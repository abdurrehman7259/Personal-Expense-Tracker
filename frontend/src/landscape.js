import { CATEGORIES, parseDay } from './utils.js';

// Turns expenses into hill shapes: one ridge per category, where height is
// the money spent at that point in time.

export const WIDTH = 1200;
export const HEIGHT = 400;

const POINTS = 17;
const DAY = 24 * 60 * 60 * 1000;
const BASES = [205, 155, 105, 55]; // resting height of each ridge, back to front
const PEAK = 175;

const smooth = (values) =>
  values.map((value, i) => {
    const left = values[i - 1] ?? value;
    const right = values[i + 1] ?? value;
    return left * 0.25 + value * 0.5 + right * 0.25;
  });

// A curve through every point (Catmull-Rom converted to Bezier).
function toPath(points) {
  let path = `M0 ${HEIGHT} L${points[0][0]} ${points[0][1].toFixed(1)}`;
  for (let i = 0; i < points.length - 1; i += 1) {
    const [p0, p1, p2, p3] = [points[i - 1] ?? points[i], points[i], points[i + 1], points[i + 2] ?? points[i + 1]];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    path += ` C${[...c1, ...c2, ...p2].map((n) => n.toFixed(1)).join(' ')}`;
  }
  return `${path} L${WIDTH} ${HEIGHT} Z`;
}

export function buildRidges(expenses) {
  const spending = expenses.filter((item) => item.type === 'Expense');
  const days = spending.map((item) => parseDay(item.date).getTime());
  let start = days.length ? Math.min(...days) : 0;
  let end = days.length ? Math.max(...days) : DAY;
  // A very short range would put everything on one point, so widen it.
  if (end - start < 6 * DAY) {
    const middle = (start + end) / 2;
    start = middle - 3 * DAY;
    end = middle + 3 * DAY;
  }

  const layers = CATEGORIES.map((category) => {
    const buckets = Array(POINTS).fill(0);
    spending.forEach((item, i) => {
      if (item.category !== category) return;
      // One empty point is kept at each side, so no peak is cut off by the edge.
      buckets[1 + Math.round(((days[i] - start) / (end - start)) * (POINTS - 3))] += item.amount;
    });
    return { category, values: smooth(buckets), total: buckets.reduce((a, b) => a + b, 0) };
  });

  const highest = Math.max(1, ...layers.flatMap((layer) => layer.values));

  // Biggest category at the back, so smaller ones are never hidden.
  return layers
    .sort((a, b) => b.total - a.total)
    .map((layer, depth) => ({
      category: layer.category,
      path: toPath(
        layer.values.map((value, i) => [
          (i / (POINTS - 1)) * WIDTH,
          HEIGHT - BASES[depth] - (value / highest) * PEAK - Math.sin(i * 1.3 + depth * 2) * 6,
        ])
      ),
    }));
}

// 0 = everything spent, 1 = everything kept.
export function savedShare({ income, balance }) {
  if (income <= 0) return 0;
  return Math.min(1, Math.max(0, balance / income));
}
