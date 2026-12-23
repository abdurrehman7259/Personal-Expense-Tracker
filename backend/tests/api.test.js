import { after, before, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { createApp } from '../src/app.js';

const valid = {
  title: 'Lunch',
  amount: 450.5,
  category: 'Food',
  date: '2026-12-23',
  type: 'Expense',
};

let rows;
let nextId;
let broken;
const check = () => {
  if (broken) throw new Error('secret connection string leaked');
};

const fakeModel = {
  findAll: async () => (check(), rows),
  findById: async (id) => (check(), rows.find((row) => row.id === id) ?? null),
  create: async (values) => {
    check();
    const row = { id: nextId++, ...values };
    rows.push(row);
    return row;
  },
  update: async (id, values) => {
    check();
    const row = rows.find((item) => item.id === id);
    return row ? Object.assign(row, values) : null;
  },
  remove: async (id) => {
    check();
    const index = rows.findIndex((row) => row.id === id);
    return index === -1 ? null : rows.splice(index, 1)[0];
  },
};

let server;
let base;

beforeEach(() => {
  rows = [{ id: 1, ...valid }];
  nextId = 2;
  broken = false;
});

before(async () => {
  const app = express();
  app.use(createApp(fakeModel));
  await new Promise((resolve) => {
    server = app.listen(0, resolve);
  });
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

async function call(method, path, body, headers = {}) {
  const response = await fetch(base + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...headers },
    body: body === undefined ? undefined : typeof body === 'string' ? body : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json(), headers: response.headers };
}

test('GET all returns 200 and an array', async () => {
  const res = await call('GET', '/api/expenses');
  assert.equal(res.status, 200);
  assert.equal(res.body.length, 1);
});

test('GET one returns 200, or 404 for an unknown or malformed id', async () => {
  assert.equal((await call('GET', '/api/expenses/1')).status, 200);
  for (const id of ['999', 'abc', '1.5', '99999999999999999999']) {
    const res = await call('GET', `/api/expenses/${id}`);
    assert.equal(res.status, 404, id);
    assert.deepEqual(res.body, { message: 'Expense not found' });
  }
});

test('POST creates a record and returns 201', async () => {
  const res = await call('POST', '/api/expenses', valid);
  assert.equal(res.status, 201);
  assert.equal(res.body.title, 'Lunch');
});

test('POST rejects missing and invalid fields with 400', async () => {
  const empty = await call('POST', '/api/expenses', {});
  assert.equal(empty.status, 400);
  assert.equal(Object.keys(empty.body.errors).length, 5);

  const bad = {
    title: ['   ', 'x'.repeat(101), 5],
    amount: [0, -5, 'abc', '1e5', 0.001, 1e12, true],
    category: ['Rent', 'food', []],
    date: ['2026-02-30', '23-12-2026', 'soon', 20261223],
    type: ['Gift', 1],
  };
  for (const [field, values] of Object.entries(bad)) {
    for (const value of values) {
      const res = await call('POST', '/api/expenses', { ...valid, [field]: value });
      assert.equal(res.status, 400, `${field}=${JSON.stringify(value)}`);
      assert.ok(res.body.errors[field]);
    }
  }
  assert.equal(rows.length, 1);
});

test('POST ignores fields the client must not set', async () => {
  const res = await call('POST', '/api/expenses', { ...valid, id: 77, created_at: 'x' });
  assert.equal(res.body.id, 2);
  assert.equal(res.body.created_at, undefined);
});

test('SQL text in a title is stored as plain text', async () => {
  const title = "x'); DROP TABLE expenses;--";
  const res = await call('POST', '/api/expenses', { ...valid, title });
  assert.equal(res.status, 201);
  assert.equal(res.body.title, title);
});

test('malformed JSON returns 400', async () => {
  const res = await call('POST', '/api/expenses', '{bad');
  assert.equal(res.status, 400);
  assert.equal(res.body.message, 'Request body is not valid JSON');
});

test('PUT updates, needs all fields, and returns 404 for an unknown id', async () => {
  const ok = await call('PUT', '/api/expenses/1', { ...valid, amount: 900 });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.amount, 900);
  assert.equal((await call('PUT', '/api/expenses/1', { amount: 5 })).status, 400);
  assert.equal((await call('PUT', '/api/expenses/999', valid)).status, 404);
});

test('PATCH updates one field and rejects an empty body', async () => {
  const ok = await call('PATCH', '/api/expenses/1', { title: 'Dinner' });
  assert.equal(ok.status, 200);
  assert.equal(ok.body.title, 'Dinner');
  assert.equal(ok.body.amount, 450.5);
  assert.equal((await call('PATCH', '/api/expenses/1', {})).status, 400);
  assert.equal((await call('PATCH', '/api/expenses/1', { amount: -1 })).status, 400);
});

test('DELETE removes a record, then returns 404', async () => {
  assert.equal((await call('DELETE', '/api/expenses/1')).status, 200);
  assert.equal((await call('DELETE', '/api/expenses/1')).status, 404);
});

test('database failure returns 500 without leaking the reason', async (t) => {
  t.mock.method(console, 'error', () => {});
  broken = true;
  const res = await call('GET', '/api/expenses');
  assert.equal(res.status, 500);
  assert.deepEqual(res.body, { message: 'Something went wrong on the server' });
});

test('CORS allows only the configured frontend', async () => {
  const good = await call('GET', '/', undefined, { Origin: 'http://localhost:5173' });
  assert.equal(good.headers.get('access-control-allow-origin'), 'http://localhost:5173');
  const evil = await call('GET', '/', undefined, { Origin: 'https://evil.example' });
  assert.equal(evil.headers.get('access-control-allow-origin'), null);
});

test('unknown route returns JSON 404', async () => {
  const res = await call('GET', '/nope');
  assert.equal(res.status, 404);
  assert.equal(res.body.message, 'Route not found');
});

// Runs last because it uses up the write limit.
test('too many writes return 429', async () => {
  let last;
  for (let i = 0; i < 45; i += 1) last = await call('DELETE', '/api/expenses/999');
  assert.equal(last.status, 429);
});
