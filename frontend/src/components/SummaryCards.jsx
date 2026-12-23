import { useEffect, useRef, useState } from 'react';
import { formatMoney } from '../utils.js';

// Counts from the previous number to the new one.
function useCountUp(target) {
  const [shown, setShown] = useState(0);
  const current = useRef(0);

  useEffect(() => {
    const from = current.current;
    const isInstant = window.matchMedia('(prefers-reduced-motion: reduce)').matches || document.hidden;
    const start = performance.now();
    let frame;

    const step = (now) => {
      const progress = isInstant ? 1 : Math.min(1, Math.max(0, (now - start) / 800));
      const eased = 1 - (1 - progress) ** 4;
      current.current = progress === 1 ? target : Math.round(from + (target - from) * eased);
      setShown(current.current);
      if (progress < 1) frame = requestAnimationFrame(step);
    };

    if (isInstant) step(start);
    else frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [target]);

  return shown;
}

function Card({ name, label, value }) {
  const shown = useCountUp(value);
  return (
    <div className={`card card-${name}`}>
      <dt>{label}</dt>
      <dd>{formatMoney(shown)}</dd>
    </div>
  );
}

export default function SummaryCards({ totals }) {
  return (
    <dl className="cards wrap">
      <Card name="income" label="Total Income" value={totals.income} />
      <Card name="expense" label="Total Expense" value={totals.expense} />
      <Card name="balance" label="Balance" value={totals.balance} />
    </dl>
  );
}
