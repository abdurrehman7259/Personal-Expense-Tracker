export const CATEGORIES = ['Food', 'Travel', 'Bills', 'Other'];
export const TYPES = ['Income', 'Expense'];
export const MAX_AMOUNT = 9_999_999_999.99;

const FIELDS = ['title', 'amount', 'category', 'date', 'type'];

const isEmpty = (value) =>
  value === undefined || value === null || (typeof value === 'string' && value.trim() === '');

function isRealDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  // The round trip rejects dates such as 2026-02-30.
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

const rules = {
  title(value) {
    if (typeof value !== 'string') return { error: 'Title must be text' };
    const title = value.trim();
    if (title.length > 100) return { error: 'Title must be 100 characters or fewer' };
    return { value: title };
  },
  amount(value) {
    const isNumeric =
      typeof value === 'number' ||
      (typeof value === 'string' && /^\d+(\.\d+)?$/.test(value.trim()));
    const amount = isNumeric ? Math.round(Number(value) * 100) / 100 : NaN;
    if (!Number.isFinite(amount) || amount <= 0) {
      return { error: 'Amount must be a number greater than 0' };
    }
    if (amount > MAX_AMOUNT) return { error: 'Amount is too large' };
    return { value: amount };
  },
  category(value) {
    if (!CATEGORIES.includes(value)) {
      return { error: `Category must be one of: ${CATEGORIES.join(', ')}` };
    }
    return { value };
  },
  date(value) {
    if (!isRealDate(value)) return { error: 'Date must be a real date in YYYY-MM-DD format' };
    return { value };
  },
  type(value) {
    if (!TYPES.includes(value)) return { error: `Type must be one of: ${TYPES.join(', ')}` };
    return { value };
  },
};

/**
 * Checks a request body. Only the known fields are copied to `values`, so a
 * client can never set columns such as id or created_at.
 * With `partial: true` (PATCH) missing fields are allowed.
 */
export function validateExpense(body, { partial = false } = {}) {
  const errors = {};
  const values = {};

  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return { errors: { body: 'Request body must be a JSON object' }, values };
  }

  for (const field of FIELDS) {
    if (partial && body[field] === undefined) continue;
    if (isEmpty(body[field])) {
      errors[field] = `${field[0].toUpperCase()}${field.slice(1)} is required`;
      continue;
    }
    const result = rules[field](body[field]);
    if (result.error) errors[field] = result.error;
    else values[field] = result.value;
  }

  if (partial && !Object.keys(errors).length && !Object.keys(values).length) {
    errors.body = 'Send at least one field to update';
  }

  return { errors, values };
}
