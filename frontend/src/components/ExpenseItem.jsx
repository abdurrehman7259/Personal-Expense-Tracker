import { formatDay, formatMoney } from '../utils.js';
import Icon from './Icon.jsx';

export default function ExpenseItem({ expense, delay, isLeaving, onEdit, onDelete }) {
  const { title, amount, category, date, type } = expense;
  const isIncome = type === 'Income';

  return (
    <li className={`item ${category} ${isLeaving ? 'is-leaving' : ''}`} style={{ animationDelay: `${delay}ms` }}>
      <time className="item-date" dateTime={date}>
        <strong>{formatDay(date, { day: 'numeric' })}</strong>
        {formatDay(date, { month: 'short', year: 'numeric' })}
      </time>
      <div className="item-main">
        <h3>{title}</h3>
        <p>
          <span className="item-category">{category}</span>
          {type}
        </p>
      </div>
      <p className={`item-amount ${isIncome ? 'is-income' : ''}`}>
        {isIncome ? '+' : '−'}
        {formatMoney(amount)}
      </p>
      <div className="item-actions">
        <button type="button" className="icon-button" onClick={() => onEdit(expense)} aria-label={`Edit ${title}`}>
          <Icon name="edit" />
        </button>
        <button
          type="button"
          className="icon-button is-danger"
          onClick={() => onDelete(expense)}
          aria-label={`Delete ${title}`}
        >
          <Icon name="trash" />
        </button>
      </div>
    </li>
  );
}
