import { useMemo } from 'react';
import { buildRidges, HEIGHT, savedShare, WIDTH } from '../landscape.js';
import { formatDay, formatMoney } from '../utils.js';

function getHeadline({ income, expense, balance }) {
  if (income === 0 && expense === 0) return 'Your landscape is waiting for its first entry.';
  if (income === 0) return 'Add your income to raise the sun.';
  if (balance < 0) return `You have spent ${formatMoney(-balance)} more than you earned.`;
  return `You still have ${Math.round((balance / income) * 100)}% of what you earned.`;
}

export default function Landscape({ expenses, totals, activeCategory, isReady, children }) {
  const ridges = useMemo(() => buildRidges(expenses), [expenses]);
  const days = expenses.filter((item) => item.type === 'Expense').map((item) => item.date).sort();
  const sunDrop = (1 - savedShare(totals)) * 100;

  return (
    <section className="scene" aria-label="Spending overview">
      <div className="cloud cloud-one" />
      <div className="cloud cloud-two" />
      <div className="sun-track" style={{ transform: `translateY(${isReady ? sunDrop : 100}%)` }}>
        <div className="sun" />
      </div>

      <svg className="ridges" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
        <defs>
          {ridges.map(({ category }) => (
            <linearGradient key={category} id={`ridge-${category}`} x1="0" y1="0" x2="0.25" y2="1">
              <stop offset="0" className={`stop-light ${category}`} />
              <stop offset="0.45" className={`stop-main ${category}`} />
              <stop offset="1" className={`stop-deep ${category}`} />
            </linearGradient>
          ))}
        </defs>
        {isReady &&
          ridges.map(({ category, path }, depth) => (
            <path
              key={category}
              className={`ridge ${activeCategory !== 'All' && activeCategory !== category ? 'is-dim' : ''}`}
              d={path}
              fill={`url(#ridge-${category})`}
              style={{ d: `path("${path}")`, animationDelay: `${depth * 110}ms` }}
            />
          ))}
      </svg>

      <div className="wrap scene-content">
        {children}
        {isReady && (
          <div className="headline">
            <p>{getHeadline(totals)}</p>
            <span>Each ridge is a category. It rises where you spent more. The sun rises as you save.</span>
          </div>
        )}
      </div>

      {isReady && days.length > 0 && days[0] !== days.at(-1) && (
        <div className="wrap scene-dates" aria-hidden="true">
          <span>{formatDay(days[0])}</span>
          <span>{formatDay(days.at(-1))}</span>
        </div>
      )}
    </section>
  );
}
