import { useRef, useState } from 'react';
import { CATEGORIES, TYPES, today, validate } from '../utils.js';
import Icon from './Icon.jsx';
import Modal from './Modal.jsx';

const emptyForm = () => ({ title: '', amount: '', category: '', date: today(), type: 'Expense' });

function FieldError({ id, message }) {
  return message ? (
    <p className="field-error" id={id}>
      {message}
    </p>
  ) : null;
}

export default function ExpenseForm({ expense, onSave, onClose }) {
  const isEditing = Boolean(expense);
  const [form, setForm] = useState(() =>
    expense
      ? {
          title: expense.title,
          amount: String(expense.amount),
          category: expense.category,
          date: expense.date,
          type: expense.type,
        }
      : emptyForm()
  );
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const formRef = useRef(null);

  function change(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  }

  async function submit(event) {
    event.preventDefault();
    if (isSaving) return;

    const found = validate(form);
    setErrors(found);
    setFailure('');
    const firstInvalid = Object.keys(found)[0];
    if (firstInvalid) {
      formRef.current.querySelector(`[name="${firstInvalid}"]`)?.focus();
      return;
    }

    setIsSaving(true);
    try {
      await onSave({ ...form, title: form.title.trim(), amount: Number(form.amount) });
    } catch (error) {
      setErrors(error.fields ?? {});
      setFailure(error.message);
      setIsSaving(false);
    }
  }

  const describe = (name) => ({
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  return (
    <Modal labelledBy="form-title" onClose={onClose}>
      <form ref={formRef} onSubmit={submit} noValidate>
        <div className="modal-head">
          <h2 id="form-title">{isEditing ? 'Edit entry' : 'Add entry'}</h2>
          <button type="button" className="icon-button" onClick={onClose} aria-label="Close">
            <Icon name="close" />
          </button>
        </div>

        <fieldset className="segments">
          <legend className="visually-hidden">Type</legend>
          {TYPES.map((type) => (
            <label key={type}>
              <input type="radio" name="type" value={type} checked={form.type === type} onChange={change} />
              <span>{type}</span>
            </label>
          ))}
        </fieldset>

        <div className="field">
          <label htmlFor="title">Title</label>
          <input
            id="title"
            name="title"
            value={form.title}
            onChange={change}
            maxLength={100}
            autoComplete="off"
            placeholder="Bus fare to campus"
            autoFocus
            {...describe('title')}
          />
          <FieldError id="title-error" message={errors.title} />
        </div>

        <div className="field-row">
          <div className="field">
            <label htmlFor="amount">Amount (Rs)</label>
            <input
              id="amount"
              name="amount"
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              value={form.amount}
              onChange={change}
              placeholder="250"
              {...describe('amount')}
            />
            <FieldError id="amount-error" message={errors.amount} />
          </div>
          <div className="field">
            <label htmlFor="date">Date</label>
            <input id="date" name="date" type="date" value={form.date} onChange={change} {...describe('date')} />
            <FieldError id="date-error" message={errors.date} />
          </div>
        </div>

        <fieldset className="field" {...describe('category')}>
          <legend>Category</legend>
          <div className="category-options">
            {CATEGORIES.map((category) => (
              <label key={category} className={category}>
                <input
                  type="radio"
                  name="category"
                  value={category}
                  checked={form.category === category}
                  onChange={change}
                />
                <span>{category}</span>
              </label>
            ))}
          </div>
          <FieldError id="category-error" message={errors.category} />
        </fieldset>

        {failure && (
          <p className="form-failure" role="alert">
            {failure}
          </p>
        )}

        <div className="modal-actions">
          <button type="button" className="button button-plain" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="button button-ink" disabled={isSaving}>
            {isSaving ? 'Saving…' : isEditing ? 'Save changes' : 'Add entry'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
