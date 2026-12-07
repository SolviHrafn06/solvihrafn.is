import { dailyRandom } from './puzzles.mjs';

export const mazeSize = 9;
export const mazeDirections = [
  {key:'ArrowUp',row:-1,col:0,bit:1,opposite:4},
  {key:'ArrowRight',row:0,col:1,bit:2,opposite:8},
  {key:'ArrowDown',row:1,col:0,bit:4,opposite:1},
  {key:'ArrowLeft',row:0,col:-1,bit:8,opposite:2},
];
const xy = (n,width) => [Math.floor(n/width),n%width];

export function mazeTarget(cell, direction) {
  const [r,c] = xy(cell,mazeSize);
  const y = r + direction.row, x = c + direction.col;
  return y >= 0 && y < mazeSize && x >= 0 && x < mazeSize ? y*mazeSize+x : -1;
}

export function dailyMaze(day) {
  const random = dailyRandom(day,'maze-v1');
  const passages=Array(mazeSize*mazeSize).fill(0), parents=Array(passages.length).fill(-1), depth=Array(passages.length).fill(0);
  const stack=[0];
  let goal=0;
  while(stack.length) {
    const cell=stack.at(-1);
    const options=mazeDirections.map(d=>[d,mazeTarget(cell,d)]).filter(([,n])=>n>0&&parents[n]===-1);
    if(!options.length){stack.pop();continue;}
    const [direction,next]=options[random(options.length)];
    passages[cell]|=direction.bit;passages[next]|=direction.opposite;
    parents[next]=cell;depth[next]=depth[cell]+1;
    if(depth[next]>depth[goal])goal=next;
    stack.push(next);
  }
  const solution=[];
  for(let cell=goal;cell>0;cell=parents[cell])solution.push(cell);
  return {passages,goal,solution:solution.reverse()};
}

export function replayMaze(raw, maze) {
  const steps=[], trail=[0];
  let current=0;
  for(const next of Array.isArray(raw?.moves) ? raw.moves.slice(0,4096) : []) {
    if(current===maze.goal || !mazeDirections.some(d => (maze.passages[current]&d.bit) && mazeTarget(current,d)===next))break;
    current=next;steps.push(next);
    const prior=trail.lastIndexOf(next);
    if(prior>=0)trail.length=prior+1;else trail.push(next);
  }
  return {current,moves:steps,trail,won:current===maze.goal};
}

export const pegSize=5;
export const hasPeg=(board,cell)=>Boolean(board&(1<<cell));
const jumps=[];
for(let from=0;from<pegSize*pegSize;from++){
  const [y,x]=xy(from,pegSize);
  for(const {row,col} of mazeDirections){
    const ty=y+2*row,tx=x+2*col;
    if(ty<0||tx<0||ty>=pegSize||tx>=pegSize)continue;
    const over=(y+row)*pegSize+x+col,to=ty*pegSize+tx;
    jumps.push({from,over,to,mask:(1<<from)|(1<<over)|(1<<to)});
  }
}
export const pegJumps=board=>jumps.filter(j=>hasPeg(board,j.from)&&hasPeg(board,j.over)&&!hasPeg(board,j.to));
export const pegCount=board=>{let n=0;for(let b=board;b;b&=b-1)n++;return n;};

export function dailyPegs(day){
  const random=dailyRandom(day,'pegs-v1'), target=7+random(3);
  function expand(board,moves){
    if(moves.length===target)return {board,solution:moves.slice().reverse()};
    const choices=jumps.filter(j=>!hasPeg(board,j.from)&&!hasPeg(board,j.over)&&hasPeg(board,j.to));
    while(choices.length){
      const j=choices.splice(random(choices.length),1)[0];
      const result=expand(board^j.mask,[...moves,[j.from,j.to]]);
      if(result)return result;
    }
    return null;
  }
  return expand(1 << (6+random(3)*5+random(3)),[]) || expand(1<<12,[]);
}

export function replayPegs(raw, initial){
  let board=initial;
  const moves=[];
  for(const entry of Array.isArray(raw?.moves) ? raw.moves.slice(0,24) : []){
    const [from,to]=Array.isArray(entry)?entry:[];
    const choice=pegJumps(board).find(j=>j.from===from&&j.to===to);
    if(!choice)break;
    board^=choice.mask;moves.push([from,to]);
  }
  return {board,moves,won:pegCount(board)===1};
}
