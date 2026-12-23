import ExpenseItem from './ExpenseItem.jsx';

export default function ExpenseList({ expenses, leavingId, onEdit, onDelete }) {
  return (
    <ul className="list">
      {expenses.map((expense, index) => (
        <ExpenseItem
          key={expense.id}
          expense={expense}
          delay={Math.min(index, 10) * 35}
          isLeaving={expense.id === leavingId}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      ))}
    </ul>
  );
}
