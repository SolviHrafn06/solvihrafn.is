// Drawn for this board; no web font, icon pack or external image requests.
const bodies = {
  p: 'M19 20a5.5 5.5 0 1 1 10 0c-1 2 0 4 2 7l3 5H14l3-5c2-3 3-5 2-7Z',
  r: 'M13 10h6v5h3v-5h4v5h3v-5h6v9l-4 4v6l3 3H14l3-3v-6l-4-4Z',
  n: 'M16 32c0-7 5-9 10-14l-8 5-6-2 5-7 5-4V6l5 3c9 2 12 11 9 23Z',
  b: 'M24 7c-2 4-10 8-10 13 0 4 3 6 7 7l-5 5h16l-5-5c4-1 7-3 7-7 0-5-8-9-10-13Z',
  q: 'M9 14l9 7 6-10 6 10 9-7-5 15v3H14v-3Z',
  k: 'M24 16c-3-5-11-6-13 0-2 5 3 9 7 12l-2 4h16l-2-4c4-3 9-7 7-12-2-6-10-5-13 0Z',
};

export default function Piece({ type, color }) {
  return <svg className={'skak-piece ' + color} viewBox="0 0 48 48" width="44" height="44" aria-hidden="true" focusable="false">
    <g className="skak-piece-body" fill={color === 'w' ? '#fcf9ee' : '#21343e'}
      stroke="#182a33" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round">
      {type === 'k' && <path className="skak-piece-detail" d="M24 16V5m-4 4h8" />}
      <path d={bodies[type]} />
      {type === 'q' && <><circle cx="8.5" cy="13" r="2.2" /><circle cx="24" cy="9" r="2.2" /><circle cx="39.5" cy="13" r="2.2" /></>}
      <path d="M15 32h18l3 3 1 4H11l1-4Z" />
      <path className="skak-piece-detail" d="M13 36h22" />
      {type === 'n' && <path className="skak-piece-detail" d="M21 15h.1" strokeWidth="2.5" />}
      {type === 'b' && <path className="skak-piece-detail" d="m25 13-4 6m-5 3h16" />}
      {type === 'r' && <path className="skak-piece-detail" d="M16 20h16" />}
      {type === 'q' && <path className="skak-piece-detail" d="M14 29h20" />}
      {type === 'k' && <path className="skak-piece-detail" d="M24 17v8m-7 3h14" />}
    </g>
  </svg>;
}

