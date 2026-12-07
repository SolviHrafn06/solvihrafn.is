import Link from 'next/link';
import { SiteHeader, SiteFooter } from './experience';
import { gamesFor } from './daily-catalog.js';
import { DailyStatus, DailyProgressProvider } from './daily-ui';
import PortfolioLinks from './portfolio-links';
import './daily-home.css';


function GameArt({ id, en }) {
  if (id === 'sudoku') return <svg viewBox="0 0 260 120" aria-hidden="true">
    <rect x="85" y="15" width="90" height="90" rx="6" fill="#deeee1"/>
    <path d="M115 15v90m30-90v90M85 45h90M85 75h90" stroke="#457063" strokeWidth="2"/>
    <g fill="#194b3f" fontSize="21" fontWeight="750" textAnchor="middle">
      <text x="100" y="38">4</text><text x="160" y="38">9</text><text x="130" y="68">6</text><text x="100" y="98">1</text><text x="160" y="98">3</text>
    </g>
  </svg>;
  if (id === 'ord') return <svg viewBox="0 0 260 120" aria-hidden="true">
    {['#d2c5df','#c49a62','#9dc99e','#e8d9ed','#9dc99e'].map((fill,i)=>
      <rect key={i} x={52+i*32} y={43} width="28" height="34" rx="4" fill={fill}/>)}
    <g fontSize="21" fontWeight="750" textAnchor="middle" fill="#362646">
      {[...(en ? 'SLANG' : 'FIMM?')].map((letter,i)=><text key={i} x={66+i*32} y="68">{letter}</text>)}
    </g>
  </svg>;
  if (id === 'domino') return <svg viewBox="0 0 260 120" aria-hidden="true">
    <g transform="rotate(-14 105 60)">
      <rect x="68" y="37" width="83" height="46" rx="7" fill="#fff2d8" stroke="#694128" strokeWidth="2"/>
      <path d="M110 37v46" stroke="#a77e5b" strokeWidth="2"/>
      <g fill="#6c4533"><circle cx="89" cy="60" r="4"/><circle cx="123" cy="51" r="4"/><circle cx="130" cy="60" r="4"/><circle cx="137" cy="69" r="4"/></g>
    </g>
    <g transform="rotate(18 164 63)">
      <rect x="143" y="26" width="43" height="77" rx="7" fill="#fff2d8" stroke="#694128" strokeWidth="2"/>
      <path d="M143 64h43" stroke="#a77e5b" strokeWidth="2"/>
      <g fill="#6c4533"><circle cx="157" cy="40" r="4"/><circle cx="173" cy="50" r="4"/><circle cx="165" cy="83" r="4"/></g>
    </g>
  </svg>;
  if (id === 'lag') return <svg viewBox="0 0 260 120" aria-hidden="true">
    <circle cx="130" cy="60" r="51" fill="none" stroke="#ffe9cd" opacity=".3" />
    <circle cx="130" cy="60" r="41" fill="none" stroke="#ffe9cd" opacity=".3" />
    <g fill="#fff0d8">{[14, 30, 49, 29, 62, 84, 56, 27, 47, 20, 12].map((h,i) =>
      <rect key={i} x={71+i*11} y={60-h/2} width="6" height={h} rx="3" />)}</g>
  </svg>;
  if (id === 'wiki') return <svg viewBox="0 0 260 120" aria-hidden="true">
    <path d="M46 79h47V40h78v39h41m-111 0h51m19-39h41" fill="none" stroke="#d8eadd" strokeWidth="2" strokeDasharray="4 5" />
    <path d="M46 79h47V40h78v39h41" fill="none" stroke="#ecf7ec" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
    <g fill="#244d3e" stroke="#ecf7ec" strokeWidth="3">
      <circle cx="46" cy="79" r="9"/><circle cx="93" cy="40" r="7"/><circle cx="171" cy="40" r="7"/><circle cx="212" cy="79" r="9"/>
    </g>
    <circle cx="212" cy="79" r="3" fill="#ecf7ec"/>
  </svg>;
  if (id === 'tengingar') return <svg viewBox="0 0 260 120" aria-hidden="true">
    {[0,1,2,3].flatMap(i => [0,1,2,3].map(j => <rect key={i*4+j} x={84+j*25} y={15+i*25}
      width="18" height="18" rx="3" fill={['#faf2d7','#db9756','#f1c477','#f5d8a2'][(j+i)%4]} />))}
  </svg>;
  if (id === 'tolur') return <svg viewBox="0 0 260 120" aria-hidden="true">
    <rect x="75" y="26" width="110" height="68" rx="9" fill="#d4ebee"/>
    <path d="M130 42v36" stroke="#99c4cd" strokeWidth="2"/>
    <path d="M90 60h26m-13-13v26m41-25l25 24m0-24l-25 24" fill="none" stroke="#22515f" strokeWidth="4" strokeLinecap="round"/>
  </svg>;
  if (id === 'putt') return <svg viewBox="0 0 260 120" aria-hidden="true">
    <path d="M66 30h128v60H66z" fill="#93b779" opacity=".46"/>
    <path d="M85 76l48-28 30 16" fill="none" stroke="#e5f0d7" strokeDasharray="4 7" strokeWidth="3"/>
    <ellipse cx="168" cy="67" rx="12" ry="6" fill="#213c2a"/>
    <path d="M168 67V32l21 8-21 6" fill="#ecc178" stroke="#f6eddb" strokeWidth="2" strokeLinejoin="round"/>
    <circle cx="83" cy="77" r="6" fill="#fff9e6"/>
  </svg>;
  if (id === 'fyrst') return <svg viewBox="0 0 260 120" aria-hidden="true">
    <path d="M75 19v82" fill="none" stroke="#d7c9e5" strokeWidth="3"/>
    {[28,60,92].map((y,i) => <g key={y}>
      <circle cx="75" cy={y} r="6" fill="#f5eafa"/>
      <rect x="94" y={y-6} width={[70,98,56][i]} height="12" rx="5" fill="#f5eafa" opacity={1-i*.16}/>
    </g>)}
  </svg>;
  return <svg viewBox="0 0 260 120" aria-hidden="true">
    <path d="M66 20h128v80H66z" fill="#314e6b" />
    <path d="M66 20h32v20H66zm64 0h32v20h-32zM98 40h32v20H98zm64 0h32v20h-32zM66 60h32v20H66zm64 0h32v20h-32zm-32 20h32v20H98zm64 0h32v20h-32z" fill="#9db4c5" opacity=".52"/>
    <path d="M108 85c0-14 6-17 16-26l-15 5-9-5 9-12 11-8 3-9 9 8c18 4 23 25 19 47zm-4 2h48l6 10h-60z"
      fill="#f6efe0" stroke="#1c344d" strokeWidth="3" strokeLinejoin="round"/>
    <circle cx="120" cy="47" r="2" fill="#1c344d"/>
  </svg>;
}

export default function Home({locale}) {
  const en = locale === "en";
  const title = en ? "Free Daily Games" : "Daglegir leikir";
  return <><SiteHeader /><main id="main" className="daily-home wrap">
    <PortfolioLinks />
    <header className="daily-head">
      <h1>{title}</h1>
      <p>{en ? "New puzzles every day. Play free, with no account." : "Nýjar þrautir á hverjum degi."}</p>
    </header>
    <DailyProgressProvider><ul className="daily-grid" aria-label={title}>
      {gamesFor(locale).map(game => <li key={game.id}>
        <Link className={'daily-tile daily-tile-' + game.id} href={game.href}>
          <div className="daily-art"><GameArt id={game.id} en={en} /></div>
          <div className="daily-tile-copy"><div><h2>{game.name}</h2><p>{game.description}</p><DailyStatus game={en && game.id === 'ord' ? 'slang' : en && game.id === 'tengingar' ? 'word-groups' : game.id} /></div><span aria-hidden="true">→</span></div>
        </Link>
      </li>)}
    </ul></DailyProgressProvider>
    <div className="daily-more"><Link href="/verkefni/">{en ? "More projects by Sölvi" : "Önnur verkefni eftir Sölva"} <span aria-hidden="true">→</span></Link></div>
    {en && <p className="daily-more">Prefer Icelandic? <Link href="/is/" hrefLang="is">Spila á íslensku</Link>.</p>}
  </main><SiteFooter /></>;
}
