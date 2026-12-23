const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:5000').trim().replace(/\/+$/, '');

async function request(path, { method = 'GET', body } = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}/api/expenses${path}`, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new Error('Could not reach the server. Check your internet connection and try again.');
  }

  const data = await response.json().catch(() => null);
  if (!response.ok) {
    const error = new Error(data?.message || 'Something went wrong. Please try again.');
    error.fields = data?.errors; // per-field messages from a 400 response
    throw error;
  }
  return data;
}

export const getExpenses = () => request('');
export const createExpense = (values) => request('', { method: 'POST', body: values });
export const updateExpense = (id, values) => request(`/${id}`, { method: 'PUT', body: values });
export const deleteExpense = (id) => request(`/${id}`, { method: 'DELETE' });
