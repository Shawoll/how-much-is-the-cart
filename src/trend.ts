import { copy } from './copy';

/**
 * The trend line under the tally: the latest scores pencilled across one ruled
 * line, oldest on the left, with the newest dotted in ink. Scores sit on a
 * fixed 0–100 scale, so a line that climbs means better guesses, and the line
 * grows a step with every cart until it holds the latest twenty.
 *
 * Units are px at the default font size; the drawing is one 2rem line high.
 */
export const TREND = {
  /** Between one cart and the next. */
  step: 7,
  height: 32,
  /** Where a 100 sits, and a 0: clear of the dot's ring at either end. */
  top: 6,
  bottom: 26,
  /** Room at the ends for the dot and its ring. */
  pad: 6,
} as const;

/** Where each score is drawn, oldest first. */
export function trendPoints(scores: number[]): [number, number][] {
  const { step, top, bottom, pad } = TREND;
  return scores.map((score, i) => {
    const s = Math.min(100, Math.max(0, score));
    return [pad + i * step, Math.round((bottom - (s / 100) * (bottom - top)) * 100) / 100];
  });
}

export const trendWidth = (count: number): number => 2 * TREND.pad + Math.max(0, count - 1) * TREND.step;

const SVG = 'http://www.w3.org/2000/svg';

/**
 * Write the trend into `node`: a caption, then the line. The drawing is an
 * image whose name reads the scores out, which a pointer also gets on hover.
 * Fewer than two scores make no line, so the node hides.
 */
export function renderTrend(node: HTMLElement, scores: number[]): void {
  node.hidden = scores.length < 2;
  if (node.hidden) {
    node.replaceChildren();
    return;
  }
  const width = trendWidth(scores.length);
  const points = trendPoints(scores);
  const [lastX, lastY] = points[points.length - 1];

  const svg = document.createElementNS(SVG, 'svg');
  svg.setAttribute('viewBox', `0 0 ${width} ${TREND.height}`);
  svg.setAttribute('role', 'img');
  svg.style.width = `${width / 16}rem`;
  const title = document.createElementNS(SVG, 'title');
  title.textContent = copy.trend.values(scores);
  const line = document.createElementNS(SVG, 'polyline');
  line.setAttribute('points', points.map(([x, y]) => `${x},${y}`).join(' '));
  const dot = document.createElementNS(SVG, 'circle');
  dot.setAttribute('cx', String(lastX));
  dot.setAttribute('cy', String(lastY));
  dot.setAttribute('r', '4');
  svg.append(title, line, dot);

  const caption = document.createElement('span');
  caption.textContent = copy.trend.label(scores.length);
  node.replaceChildren(caption, svg);
}
