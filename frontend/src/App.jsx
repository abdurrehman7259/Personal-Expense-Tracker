import { useCallback, useEffect, useMemo, useState } from 'react';
import { createExpense, deleteExpense, getExpenses, updateExpense } from './api.js';
import { byNewest, getTotals } from './utils.js';
import ConfirmDelete from './components/ConfirmDelete.jsx';
import ExpenseForm from './components/ExpenseForm.jsx';
import ExpenseList from './components/ExpenseList.jsx';
import FilterBar from './components/FilterBar.jsx';
import Header from './components/Header.jsx';
import Landscape from './components/Landscape.jsx';
import SummaryCards from './components/SummaryCards.jsx';

const LEAVE_TIME = 260; // matches the "leave" animation in styles.css

export default function App() {
  const [expenses, setExpenses] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [loadError, setLoadError] = useState('');
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [form, setForm] = useState(null); // null | { expense } (expense is undefined when adding)
  const [toDelete, setToDelete] = useState(null);
  const [leavingId, setLeavingId] = useState(null);
  const [notice, setNotice] = useState('');

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      setExpenses((await getExpenses()).sort(byNewest));
      setStatus('ready');
    } catch (error) {
      setLoadError(error.message);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(''), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const totals = useMemo(() => getTotals(expenses), [expenses]);

  const counts = useMemo(() => {
    const result = { All: expenses.length };
    expenses.forEach((item) => {
      result[item.category] = (result[item.category] ?? 0) + 1;
    });
    return result;
  }, [expenses]);

  const visible = useMemo(() => {
    const text = search.trim().toLowerCase();
    return expenses.filter(
      (item) => (category === 'All' || item.category === category) && item.title.toLowerCase().includes(text)
    );
  }, [expenses, category, search]);

  async function save(values) {
    if (form.expense) {
      const saved = await updateExpense(form.expense.id, values);
      setExpenses((current) => current.map((item) => (item.id === saved.id ? saved : item)).sort(byNewest));
      setNotice('Changes saved');
    } else {
      const saved = await createExpense(values);
      setExpenses((current) => [...current, saved].sort(byNewest));
      setNotice('Entry added');
    }
    setForm(null);
  }

  async function confirmDelete(expense) {
    await deleteExpense(expense.id);
    setToDelete(null);
    setLeavingId(expense.id);
    setNotice('Entry deleted');
    setTimeout(() => {
      setExpenses((current) => current.filter((item) => item.id !== expense.id));
      setLeavingId(null);
    }, LEAVE_TIME);
  }

  function clearFilters() {
    setCategory('All');
    setSearch('');
  }

  const isReady = status === 'ready';

  return (
    <>
      <Landscape expenses={expenses} totals={totals} activeCategory={category} isReady={isReady}>
        <Header onAdd={() => setForm({})} />
      </Landscape>

      <main>
        {status === 'loading' && (
          <div className="state wrap" role="status">
            <span className="loader" />
            Loading…
          </div>
        )}

        {status === 'error' && (
          <div className="state state-error wrap" role="alert">
            <h2>We could not load your entries</h2>
            <p>{loadError}</p>
            <button type="button" className="button button-ink" onClick={load}>
              Try again
            </button>
          </div>
        )}

        {isReady && (
          <>
            <SummaryCards totals={totals} />
            <section className="entries wrap" aria-labelledby="entries-title">
              <h2 id="entries-title">Entries</h2>
              <FilterBar
                category={category}
                onCategory={setCategory}
                search={search}
                onSearch={setSearch}
                counts={counts}
              />

              {visible.length > 0 ? (
                <ExpenseList
                  key={category}
                  expenses={visible}
                  leavingId={leavingId}
                  onEdit={(expense) => setForm({ expense })}
                  onDelete={setToDelete}
                />
              ) : (
                <div className="empty">
                  <p>{expenses.length ? 'No entries match this filter.' : 'No entries yet.'}</p>
                  <button
                    type="button"
                    className="button button-ink"
                    onClick={expenses.length ? clearFilters : () => setForm({})}
                  >
                    {expenses.length ? 'Show all entries' : 'Add your first entry'}
                  </button>
                </div>
              )}
            </section>
          </>
        )}
      </main>

      {form && <ExpenseForm expense={form.expense} onSave={save} onClose={() => setForm(null)} />}
      {toDelete && (
        <ConfirmDelete expense={toDelete} onConfirm={confirmDelete} onClose={() => setToDelete(null)} />
      )}

      <div className="toast-area" role="status">
        {notice && <p className="toast">{notice}</p>}
      </div>
    </>
  );
}
