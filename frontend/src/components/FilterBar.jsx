import { CATEGORIES } from '../utils.js';
import Icon from './Icon.jsx';

export default function FilterBar({ category, onCategory, search, onSearch, counts }) {
  return (
    <div className="filters">
      <div className="chips" role="group" aria-label="Filter by category">
        {['All', ...CATEGORIES].map((name) => (
          <button
            key={name}
            type="button"
            className={`chip ${name}`}
            aria-pressed={category === name}
            onClick={() => onCategory(name)}
          >
            {name}
            <span className="chip-count">{counts[name] ?? 0}</span>
          </button>
        ))}
      </div>
      <label className="search">
        <Icon name="search" />
        <span className="visually-hidden">Search by title</span>
        <input
          type="search"
          placeholder="Search by title"
          value={search}
          onChange={(event) => onSearch(event.target.value)}
        />
      </label>
    </div>
  );
}
