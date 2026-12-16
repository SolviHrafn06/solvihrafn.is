'use client';

import { useMemo, useState } from 'react';
import { GiveUp, SolutionReveal } from '../daily-ui.js';
import { SolutionSteps } from './grid-games';
import { useCopy } from '../site-locale';
import { read, record, Result } from './shared';
import { dailyMaze, dailyPegs, hasPeg, mazeDirections, mazeSize, mazeTarget, pegCount, pegJumps, replayMaze, replayPegs } from './extra-puzzles.mjs';

function UndoBar({canUndo,undo,reset,giveUp}) {
  const t=useCopy();
  return <div className="logic-actions">
    <button type="button" disabled={!canUndo} onClick={undo}>{t('Afturkalla','Undo')}</button>
    <button type="button" disabled={!canUndo} onClick={reset}>{t('Byrja upp á nýtt','Restart')}</button>
    <GiveUp onConfirm={giveUp} />
  </div>;
}

const mazePos=(i,size=mazeSize)=>[i%size, Math.floor(i/size)];
const wallEnds = [
  [0,0,1,0], [1,0,1,1], [0,1,1,1], [0,0,0,1],
];
function wallsOf(passages,size) {
  let path='';
  for(let i=0;i<passages.length;i++){
    const [x,y]=mazePos(i,size);
    mazeDirections.forEach((d,j)=>{
      if(passages[i]&d.bit)return;
      if(j===0&&y>0 || j===3&&x>0)return;
      const [a,b,c,e]=wallEnds[j];
      path += 'M'+(x+a)+' '+(y+b)+'L'+(x+c)+' '+(y+e);
    });
  }
  return path;
}

export function MazeRound({day}) {
  const [version]=useState(()=>{const saved=read('maze',day);return saved&&saved.v!==2?1:2;});
  const t=useCopy(), maze=useMemo(()=>dailyMaze(day,version),[day,version]), size=maze.size??mazeSize;
  const pos=i=>mazePos(i,size);
  const [state,setState]=useState(()=>replayMaze(read('maze',day),maze));
  const [revealed,setRevealed] = useState(() => read('maze',day)?.revealed === true ? 'saved' : false);
  const {current,moves,trail,won}=state;
  const done = revealed || won;
  const displayTrail = revealed ? [0,...maze.solution] : trail;
  function giveUp() {
    record('maze',day,{v:version,moves,status:'ended',revealed:true});
    setRevealed(true);
  }
  const exits=maze.passages[current];
  const [x,y]=pos(current), [gx,gy]=pos(maze.goal);
  const options = mazeDirections.filter(d=>exits&d.bit);
  function update(list) {
    const next=replayMaze({moves:list},maze);
    setState(next);
    record('maze',day,list.length?{v:version,moves:list,status:next.won?'solved':'started'}:null);
  }
  // One press runs along the corridor and stops at the next junction, dead end or the flag.
  function step(dir){
    if(done || !(exits&dir.bit)) return;
    const run=[];
    for(let cell=current, d=dir; ;) {
      cell=mazeTarget(cell,d,size); run.push(cell);
      const ways=mazeDirections.filter(o=>(maze.passages[cell]&o.bit) && o.bit!==d.opposite);
      if(cell===maze.goal || ways.length!==1) break;
      d=ways[0];
    }
    update([...moves,...run]);
  }
  // Undo goes back to the junction the last run started from.
  function undoRun(){
    const list=moves.slice(0,-1);
    while(list.length && mazeDirections.filter(d=>maze.passages[list.at(-1)]&d.bit).length===2) list.pop();
    update(list);
  }
  const names=[t('Upp','Up'),t('Hægri','Right'),t('Niður','Down'),t('Vinstri','Left')];
  return <>
    {won && <Result id="maze" day={day} title={t('Þú komst út!','You found the exit!')}
      text={t('Skref: ','Steps: ')+moves.length+' · '+t('Stysta leið: ','Shortest route: ')+maze.solution.length}
      share={'🏁 '+moves.length+'/'+maze.solution.length+' '+t('skref','steps')} />}
    {revealed && <SolutionReveal focus={revealed === true}><p>{t('Línan sýnir stystu leið að fánanum frá upphafi.', 'The line shows the shortest route from the start to the flag.')} {maze.solution.length} {t('skref', 'steps')}.</p></SolutionReveal>}
    <section className="logic-panel daily-maze-panel" onKeyDown={e=>{
      const dir=mazeDirections.find(d=>d.key===e.key);
      if(dir&&!done){e.preventDefault();step(dir);}
    }}>
      <div className="logic-topline"><strong>{moves.length} {t('skref', moves.length===1?'step':'steps')}</strong><span>{t('Stysta leið: ','Shortest route: ')}{maze.solution.length}</span></div>
      <svg className="daily-maze-board" viewBox={'-0.15 -0.15 '+(size+.3)+' '+(size+.3)} role="img" aria-label={revealed ? t('Stysta leið frá upphafi að fána','Shortest route from the start to the flag') : t('Völundarhús með fána við útganginn','Maze with a flag at the exit')}>
        <path d={wallsOf(maze.passages,size)} fill="none" stroke="currentColor" strokeWidth=".105" strokeLinecap="square"/>
        <polyline points={displayTrail.map(i=>pos(i).map(v=>v+.5).join(',')).join(' ')} fill="none" stroke={revealed ? '#39684e' : '#9ab89b'} strokeWidth={revealed ? '.28' : '.21'} strokeLinejoin="round" strokeLinecap="round"/>
        <circle cx=".5" cy=".5" r=".13" fill="#789e80"/>
        <g transform={'translate('+gx+' '+gy+')'} stroke="#455333" strokeWidth=".06" strokeLinejoin="round">
          <path d="M.31 .78V.23L.77 .31L.31 .52" fill="#e8a14c"/>
        </g>
        {!revealed && <circle className="daily-maze-player" cx=".5" cy=".5" r=".30" fill="#38604e" stroke="#f8f5eb" strokeWidth=".075" style={{transform:`translate(${x}px,${y}px)`}}/>}
        {!done && options.map(d=>{const at=mazeTarget(current,d,size),[nx,ny]=pos(at);return <rect key={at} data-maze-step={at}
          x={nx} y={ny} width="1" height="1" fill="transparent" className="daily-maze-step" onClick={()=>step(d)}/>;})}
      </svg>
      {!done && <>
        <div className="daily-maze-controls" role="group" aria-label={t('Færðu þig','Move through the maze')}>
          {mazeDirections.map((d,i)=><button key={d.key} type="button" aria-label={names[i]} aria-disabled={!(exits&d.bit)}
            data-direction={d.key} onClick={()=>step(d)}>{'↑→↓←'[i]}</button>)}
        </div>
        <UndoBar canUndo={moves.length>0} undo={undoRun} reset={()=>update([])} giveUp={giveUp}/>
        <p className="logic-feedback" role="status">{t('Staða: ','Position: ')}{'ABCDEFGHIJKLM'[x]}{y+1}. {t('Opnar leiðir: ','Open directions: ')}{options.map(d=>names[mazeDirections.indexOf(d)]).join(', ')}</p>
      </>}
    </section>
    <details className="daily-game-guide"><summary>{t('Reglur','Rules')}</summary><p>{t(
      'Ýttu á ör eða næsta reit. Þú ferð eftir göngunum þar til þau greinast eða enda. Hver reitur telur eitt skref og sumar leiðir að fánanum eru styttri en aðrar.',
      'Press an arrow or tap the next square. You keep moving along the corridor until it branches or ends. Every square counts as a step, and some routes to the flag are shorter than others.'
    )}</p></details>
  </>;
}

export function PegRound({day}) {
  const [version]=useState(()=>{const saved=read('pegs',day);return saved&&saved.v!==2?1:2;});
  const t=useCopy(), puzzle=useMemo(()=>dailyPegs(day,version),[day,version]);
  const [state,setState]=useState(()=>replayPegs(read('pegs',day),puzzle.board));
  const [selected,setSelected]=useState(null);
  const [revealed,setRevealed] = useState(() => read('pegs',day)?.revealed === true ? 'saved' : false);
  const [step,setStep] = useState(0);
  const {moves,won}=state;
  const done = won || revealed;
  const board = revealed ? replayPegs({moves:puzzle.solution.slice(0,step)},puzzle.board).board : state.board;
  const [solutionFrom,solutionTo] = puzzle.solution[step] ?? [];
  const nameOf = i => 'ABCDE'[i%5]+(Math.floor(i/5)+1);
  function giveUp() {
    record('pegs',day,{v:version,moves,status:'ended',revealed:true});
    setRevealed(true);
    setSelected(null);
  }
  const jumps=pegJumps(board), remaining=pegCount(board);
  const landings=jumps.filter(j=>j.from===selected);
  function update(list){
    const next=replayPegs({moves:list},puzzle.board);
    setState(next);setSelected(null);
    record('pegs',day,list.length?{v:version,moves:list,status:next.won?'solved':'started'}:null);
  }
  function choose(i) {
    if(done)return;
    if(hasPeg(board,i))setSelected(selected===i?null:i);
    else if(landings.some(j=>j.to===i))update([...moves,[selected,i]]);
  }
  return <>
    {won && <Result id="pegs" day={day} title={t('Einn pinni eftir!','One peg left!')}
      text={t('Þú leystir þrautina.','You solved the board.')} share={'🟠 '+t('Leyst','Solved')}/>}
    {revealed && <SolutionReveal focus={revealed === true}><p>{t('Hér er ein leið frá upphafsstöðu.', 'Here’s one solution from the starting board.')}</p><SolutionSteps step={step} total={puzzle.solution.length} setStep={setStep} />{solutionFrom !== undefined && <p>{t('Næsta stökk:', 'Next jump:')} {nameOf(solutionFrom)} → {nameOf(solutionTo)}</p>}</SolutionReveal>}
    <section className="logic-panel daily-peg-panel">
      <div className="logic-topline"><strong>{remaining} {remaining===1?t('pinni eftir','peg left'):t('pinnar eftir','pegs left')}</strong></div>
      <div className="daily-peg-board" role="group" aria-label={t('Pinnaborð','Peg board')}>
        {Array.from({length:25},(_,i)=>{
          const occupied=hasPeg(board,i), canLand=landings.some(j=>j.to===i);
          const name=nameOf(i);
          return <button key={i} type="button" className="daily-peg-cell" data-peg={occupied} data-landing={canLand || (revealed && solutionTo===i)} data-next={revealed && solutionFrom===i}
            aria-label={name+': '+(occupied?t('pinni','peg'):canLand?t('hægt að lenda hér','valid landing'):t('auður reitur','empty hole'))}
            aria-pressed={occupied?selected===i:undefined} disabled={done} onClick={()=>choose(i)}><span aria-hidden="true"/></button>;
        })}
      </div>
      {!done && <>
        <p className="daily-peg-hint" role="status">{!jumps.length?t('Engin stökk eftir. Prófaðu að afturkalla.','No jumps left. Try Undo.'):selected===null?t('Veldu pinna til að hoppa með.','Choose a peg to jump.'):landings.length?t('Veldu merktan reit til að lenda á.','Tap a highlighted hole to land.'):t('Þessi pinni getur ekki hoppað.','This peg can’t jump.')}</p>
        <UndoBar canUndo={moves.length>0} undo={()=>update(moves.slice(0,-1))} reset={()=>update([])} giveUp={giveUp}/>
      </>}
    </section>
    <details className="daily-game-guide"><summary>{t('Reglur','Rules')}</summary><p>{t(
      'Hoppaðu með pinna yfir næsta pinna og lentu á auðum reit. Pinninn sem þú hoppar yfir hverfur. Þú mátt hoppa beint, en ekki á ská. Reyndu að skilja einn pinna eftir.',
      'Jump over an adjacent peg into an empty hole. The peg you jump over is removed. Jumps go across or up and down, not diagonally. Leave one peg on the board.'
    )}</p></details>
  </>;
}
