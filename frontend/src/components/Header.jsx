import Icon from './Icon.jsx';

export default function Header({ onAdd }) {
  return (
    <header className="header">
      <h1>Personal Expense Tracker</h1>
      <button className="button button-sun" type="button" onClick={onAdd}>
        <Icon name="plus" />
        Add entry
      </button>
    </header>
  );
}
