export const CATEGORIES = ['Food', 'Travel', 'Bills', 'Other'];
export const TYPES = ['Expense', 'Income'];

const wholeFormat = new Intl.NumberFormat('en-PK', { maximumFractionDigits: 0 });
const decimalFormat = new Intl.NumberFormat('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function formatMoney(value) {
  const format = Number.isInteger(value) ? wholeFormat : decimalFormat;
  return `${value < 0 ? '−' : ''}Rs ${format.format(Math.abs(value))}`;
}

// "2026-12-23" is read as a local day, so it never shifts with the time zone.
export function parseDay(day) {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(year, month - 1, date);
}

export function today() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

export const formatDay = (day, options = { day: 'numeric', month: 'short' }) =>
  parseDay(day).toLocaleDateString('en-GB', options);

export const byNewest = (a, b) => b.date.localeCompare(a.date) || b.id - a.id;

// Sums in paisa (whole numbers) to avoid decimal rounding errors.
const sum = (items) => items.reduce((total, item) => total + Math.round(item.amount * 100), 0) / 100;

export function getTotals(expenses) {
  const income = sum(expenses.filter((item) => item.type === 'Income'));
  const expense = sum(expenses.filter((item) => item.type === 'Expense'));
  return { income, expense, balance: Math.round((income - expense) * 100) / 100 };
}

export function validate(form) {
  const errors = {};
  const amount = Number(form.amount);

  if (!form.title.trim()) errors.title = 'Enter a title';
  else if (form.title.trim().length > 100) errors.title = 'Keep the title under 100 characters';

  if (String(form.amount).trim() === '') errors.amount = 'Enter an amount';
  else if (!Number.isFinite(amount) || amount < 0.01) errors.amount = 'Enter an amount greater than 0';
  else if (amount > 9_999_999_999.99) errors.amount = 'This amount is too large';

  if (!form.category) errors.category = 'Choose a category';
  if (!form.date) errors.date = 'Choose a valid date';

  return errors;
}
