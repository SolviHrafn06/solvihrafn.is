import {useCopy} from '../site-locale';
import { point } from './planning.mjs';

const inks = { yellow: '#e3a72b', red: '#d54b40', blue: '#247bb7', green: '#438755' };
const labels = { yellow: 'Gulur', red: 'Rauður', blue: 'Blár', green: 'Grænn' };

export function MarkLayer({ marks, flipped }) {
  if (!marks.length) return null;
  return <svg className="skak-marks" viewBox="0 0 8 8" aria-hidden="true">
    {marks.map(({ from, to, color }) => {
      const [x, y] = point(from, flipped);
      const [X, Y] = point(to, flipped);
      const ink = inks[color], dx = X - x, dy = Y - y;
      if (from === to) return <rect key={from} data-mark={from} data-color={color} x={x - .46} y={y - .46} width=".92" height=".92"
        rx=".12" fill={ink} fillOpacity=".22" stroke={ink} strokeWidth=".065" />;
      const knight = Math.abs(dx * dy) === 2;
      const [cx, cy] = knight ? (Math.abs(dx) === 2 ? [X, y] : [x, Y]) : [x, y];
      const angle = Math.atan2(Y - cy, X - cx);
      const ux = Math.cos(angle), uy = Math.sin(angle);
      const endX = X - .12 * ux, endY = Y - .12 * uy;
      return <g key={from + to} data-mark={from + to} data-color={color} opacity=".9">
        <path d={'M' + x + ' ' + y + 'L' + cx + ' ' + cy + 'L' + (endX - .27 * ux) + ' ' + (endY - .27 * uy)}
          fill="none" stroke={ink} strokeWidth=".16" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M0 0L-.42 -.24L-.42 .24Z" fill={ink} transform={'translate(' + endX + ' ' + endY + ') rotate(' + angle * 180 / Math.PI + ')'} />
      </g>;
    })}
  </svg>;
}

export function MarkerTools({ color, setColor, clear, hasMarks, flip, dots, setDots }) {
  const t = useCopy();
  return <div className="skak-mark-tools">
    <div className="skak-mark-buttons" role="group" aria-label={t('Merkingar á borði','Board markings')}>
      {Object.keys(inks).map(ink => <button key={ink} className="skak-color" type="button" aria-label={t(labels[ink], {yellow:'Yellow',red:'Red',blue:'Blue',green:'Green'}[ink])}
        aria-pressed={color === ink} onClick={() => setColor(ink)}><span style={{ backgroundColor: inks[ink] }} /></button>)}
      <button type="button" onClick={clear} disabled={!hasMarks}>{t('Hreinsa','Clear')}</button>
    </div>
    <div className="skak-mark-buttons">
      <button type="button" onClick={flip}>{t('Snúa borði','Flip board')}</button>
      <button type="button" aria-pressed={dots} onClick={() => setDots(!dots)}>{t('Sýna löglega leiki','Show legal moves')}</button>
    </div>
    <p>{t('Með mús: hægrismelltu á reit eða dragðu til að teikna ör.','Right-click a square or drag to draw an arrow.')}</p>
  </div>;
}

