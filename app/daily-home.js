import Link from 'next/link';
import { SiteHeader, SiteFooter } from './experience';
import newArtBackground from './daily-fifty/card-art.mjs';
import { newGameById } from './daily-fifty/catalog.mjs';
import { gameCategory, gamesFor } from './daily-catalog.js';
import { gameProgressId } from './daily-progress.mjs';
import { DailyStatus, DailyProgressProvider, DailyGameList, DailyOverview, DailyPicks } from './daily-ui';
import './daily-home.css';


function GameArt({ id, en }) {
  const newGame = newGameById[id];
  if (newGame) return <img alt="" src={"/game-art/"+id+".svg"} width="260" height="120" loading="lazy" decoding="async" />;
  if (id === 'code') return <svg viewBox="0 0 260 120" aria-hidden="true">
    {[0,1,2,3].map(i => <g key={i} transform={"translate("+(62+i*35)+",42)"}>
      <rect width="30" height="36" rx="5" fill={i===2 ? "#f3cf85" : "#e6d8e6"}/>
      <text x="15" y="25" textAnchor="middle" fontSize="21" fontWeight="700" fill="#4a344a">{['4','·','2','·'][i]}</text>
    </g>)}
  </svg>;
  if (id === 'lights') return <svg viewBox="0 0 260 120" aria-hidden="true">
    {Array.from({length:15}, (_, i) => <rect key={i} x={57+i%5*30} y={18+Math.floor(i/5)*29} width="24" height="24" rx="5" fill={[1,4,5,7,8,12,13].includes(i) ? "#f1ca6e" : "#48616c"}/>)}
  </svg>;
  if (id === 'scrambles' || id === 'missing' || id === 'ladder') {
    const tiles = id === 'scrambles' ? (en ? ['R','A','T','S'] : ['T','A','K','S']) : id === 'missing' ? (en ? ['T','·','L','E'] : ['S','·','L']) : (en ? ['C','A','T'] : ['M','Á','L']);
    return <svg viewBox="0 0 260 120" aria-hidden="true">
      {id === "ladder" && <path d="M94 19v83m71-83v83M94 47h71m-71 27h71" fill="none" stroke="#e2cbb4" strokeWidth="4"/>}
      {tiles.map((letter,i)=><g key={i} transform={"translate("+(130-(tiles.length*33)/2+i*33)+","+(id==="ladder"?43:i%2?48:39)+")"}>
        <rect width="29" height="32" rx="5" fill={letter==="·"?"#e1c49f":"#f6ead9"}/>
        <text x="14.5" y="22" textAnchor="middle" fontSize="18" fontWeight="750" fill="#503640">{letter}</text>
      </g>)}
    </svg>;
  }
  if (id === 'totals' || id === 'binary') return <svg viewBox="0 0 260 120" aria-hidden="true">
    {Array.from({length:9},(_,i)=><g key={i} transform={"translate("+(85+i%3*30)+","+(15+Math.floor(i/3)*30)+")"}>
      <rect width="26" height="26" rx="4" fill={i===4?"#edcf81":"#def0e3"}/>
      <text x="13" y="18" textAnchor="middle" fontSize="15" fontWeight="750" fill="#264c4f">{(id==="binary"?["1","0","·","0","·","1","·","1","0"]:["3","·","6","·","+","·","9","·","4"])[i]}</text>
    </g>)}
  </svg>;
  if (id === 'balance') return <svg viewBox="0 0 260 120" aria-hidden="true">
    <path d="M66 51h128m-64 0v38m-18 0h36M78 51l-13 28h26zm104 0l-13 28h26z" stroke="#fbecd4" strokeWidth="4" fill="none" strokeLinejoin="round"/>
    <circle cx="130" cy="51" r="7" fill="#eec77d"/>
  </svg>;
  if (id === 'mines') return <svg viewBox="0 0 260 120" aria-hidden="true">
    <rect x="82" y="19" width="96" height="81" rx="9" fill="#e8f0eb"/><path d="M114 19v81m32-81v81M82 46h96m-96 26h96" stroke="#89a99c" strokeWidth="2"/>
    <path d="M126 66V53l15 3-15 5" fill="#ac5653" stroke="#ac5653" strokeWidth="2"/><text x="98" y="40" textAnchor="middle" fontSize="17" fontWeight="750" fill="#325d54">2</text>
  </svg>;
  if (id === 'queens') return <svg viewBox="0 0 260 120" aria-hidden="true">
    <path d="M96 40l16 12 18-27 18 27 16-12-8 39h-52zM104 88h52" fill="#e9cc79" stroke="#f9e8b2" strokeWidth="4" strokeLinejoin="round" strokeLinecap="round"/>
    {[96,130,164].map((x,i)=><circle key={x} cx={x} cy={i===1?24:39} r="5" fill="#f9e8b2"/>)}
  </svg>;
  if (id === 'bridges') return <svg viewBox="0 0 260 120" aria-hidden="true">
    <path d="M72 55h58m0 0h58m-58 0v32M72 63h58" stroke="#f4e5bd" strokeWidth="4"/>
    {[[72,59,2],[130,59,4],[188,59,1],[130,89,1]].map(([x,y,n],i)=><g key={i}><circle cx={x} cy={y} r="14" fill="#e1e9cf" stroke="#9db68a" strokeWidth="2"/><text x={x} y={y+5} textAnchor="middle" fontSize="15" fontWeight="750" fill="#315a51">{n}</text></g>)}
  </svg>;
  if (id === 'maze') return <svg viewBox="0 0 260 120" aria-hidden="true">
    <path d="M80 20h100v80H80zM100 20v60h20V40h20v40h20V20" fill="none" stroke="#e3e8c9" strokeWidth="4" strokeLinejoin="round"/>
    <path d="M90 35v55h38V51h4v39h39V39" fill="none" stroke="#e6b963" strokeWidth="3" strokeDasharray="3 5" strokeLinecap="round"/>
    <circle cx="90" cy="35" r="4" fill="#e6b963"/><path d="M170 50V30l12 4-12 5" fill="#e6b963" stroke="#e6b963" strokeWidth="2"/>
  </svg>;
  if (id === 'pegs') return <svg viewBox="0 0 260 120" aria-hidden="true">
    {Array.from({length:15},(_,i)=><circle key={i} cx={72+i%5*29} cy={30+Math.floor(i/5)*30} r="9" fill={[1,2,4,6,7,11,13].includes(i) ? "#f1c481" : "#945f48"}/>)}
    <path d="M102 60q27-31 55 0m-11-1 11 1-3-10" fill="none" stroke="#fff3d6" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>;
  if (id === 'picture') return <svg viewBox="0 0 260 120" aria-hidden="true">
    {Array.from({length:25}, (_, i) => <rect key={i} x={85+i%5*19} y={15+Math.floor(i/5)*19} width="16" height="16" rx="2" fill={[2,6,7,8,10,11,12,13,14,17,22].includes(i) ? "#f1d9ec" : "#8e7092"}/>)}
  </svg>;
  if (id === 'slide') return <svg viewBox="0 0 260 120" aria-hidden="true">
    {[1,4,3,6,0,2,7,5,8].map((n,i) => <g key={n}><rect x={87+i%3*30} y={17+Math.floor(i/3)*30} width="25" height="25" rx="4" fill={n ? "#d9eadc" : "#5e8271"}/><text x={99+i%3*30} y={35+Math.floor(i/3)*30} textAnchor="middle" fontSize="15" fontWeight="700" fill="#275542">{n || ""}</text></g>)}
  </svg>;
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
  const games = gamesFor(locale);
  const title = en ? "Free Daily Games" : "Daglegir leikir";
  return <><SiteHeader /><main id="main" className="daily-home wrap">
    <header className="daily-head">
      <h1>{title}</h1>
      <p>{en ? `${games.length} games in English and Icelandic. New puzzles at midnight UTC.` : `${games.length} ókeypis leikir á íslensku og ensku. Nýjar þrautir á miðnætti.`}</p>
    </header>
    <DailyProgressProvider><DailyOverview /><DailyPicks /><DailyGameList label={en ? "All " + games.length + " games" : "Allir " + games.length + " leikirnir"} entries={games.map(game => ({
      id: gameProgressId(game.id, locale), gameId: game.id,
      category: gameCategory(game.id),
      name: game.name, description: game.description, href: game.href, alternate: newGameById[game.id]?.name[en ? "is" : "en"],
      card:
        <Link className={'daily-tile daily-tile-' + game.id} data-category={newGameById[game.id]?.category} href={game.href} prefetch={false}>
          <div className="daily-art" style={newArtBackground[game.id] ? {backgroundColor:newArtBackground[game.id]} : undefined}><GameArt id={game.id} en={en} /></div>
          <div className="daily-tile-copy"><div><h2>{game.name}</h2><p>{game.description}</p><DailyStatus game={gameProgressId(game.id, locale)} /></div><span aria-hidden="true">→</span></div>
        </Link>
    }))}/></DailyProgressProvider>
    <p className="daily-credit">
      {en ? 'Games by Sölvi Hrafn.' : 'Leikir eftir Sölva Hrafn.'}{' '}
      <Link href={en ? '/about/' : '/is/um/'}>{en ? 'How the puzzles are made' : 'Hvernig verða þrautirnar til?'}</Link>
    </p>
  </main><SiteFooter /></>;
}
