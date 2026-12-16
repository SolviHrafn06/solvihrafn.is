import { dailyRandom } from './puzzles.mjs';

export const mazeSize = 9;
export const mazeDirections = [
  {key:'ArrowUp',row:-1,col:0,bit:1,opposite:4},
  {key:'ArrowRight',row:0,col:1,bit:2,opposite:8},
  {key:'ArrowDown',row:1,col:0,bit:4,opposite:1},
  {key:'ArrowLeft',row:0,col:-1,bit:8,opposite:2},
];
const xy = (n,width) => [Math.floor(n/width),n%width];

export function mazeTarget(cell, direction, size = mazeSize) {
  const [r,c] = xy(cell,size);
  const y = r + direction.row, x = c + direction.col;
  return y >= 0 && y < size && x >= 0 && x < size ? y*size+x : -1;
}

export const bigMazeSize = 13;
// v2: a 13x13 maze with a few loops, so the shortest route is a real choice. Saves from before v2 keep v1.
export function dailyMaze(day, version = 2) {
  if (version !== 2) return dailyMazeV1(day);
  const S = bigMazeSize, random = dailyRandom(day,'maze-v2');
  const passages = Array(S*S).fill(0), seen = Array(S*S).fill(false), stack = [0];
  seen[0] = true;
  while (stack.length) {
    const cell = stack.at(-1);
    const options = mazeDirections.map(d=>[d,mazeTarget(cell,d,S)]).filter(([,n])=>n>=0&&!seen[n]);
    if (!options.length) { stack.pop(); continue; }
    const [d,next] = options[random(options.length)];
    passages[cell] |= d.bit; passages[next] |= d.opposite; seen[next] = true; stack.push(next);
  }
  // Open one more wall at eight dead ends to create loops.
  const exits = cell => mazeDirections.filter(d=>passages[cell]&d.bit).length;
  const ends = passages.map((_,cell)=>cell).filter(cell=>cell && exits(cell) === 1);
  for (let k = 0; k < 8 && ends.length; k++) {
    const cell = ends.splice(random(ends.length),1)[0];
    if (exits(cell) !== 1) continue;
    const closed = mazeDirections.filter(d=>!(passages[cell]&d.bit) && mazeTarget(cell,d,S) >= 0);
    const d = closed[random(closed.length)];
    passages[cell] |= d.bit; passages[mazeTarget(cell,d,S)] |= d.opposite;
  }
  const parents = Array(S*S).fill(-1), queue = [0];
  parents[0] = 0;
  for (const cell of queue) for (const d of mazeDirections) {
    const next = mazeTarget(cell,d,S);
    if ((passages[cell]&d.bit) && parents[next] === -1) { parents[next] = cell; queue.push(next); }
  }
  const goal = queue.at(-1), solution = [];
  for (let cell = goal; cell > 0; cell = parents[cell]) solution.push(cell);
  return {size:S, passages, goal, solution:solution.reverse()};
}

function dailyMazeV1(day) {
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
  const steps=[], trail=[0], size=maze.size ?? mazeSize;
  let current=0;
  for(const next of Array.isArray(raw?.moves) ? raw.moves.slice(0,4096) : []) {
    if(current===maze.goal || !mazeDirections.some(d => (maze.passages[current]&d.bit) && mazeTarget(current,d,size)===next))break;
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

// Chance that picking a random legal jump every turn ends with one peg (lower is trickier).
export function pegLuck(board, memo=new Map()){
  if(pegCount(board)===1)return 1;
  if(memo.has(board))return memo.get(board);
  const moves=pegJumps(board);
  const p=moves.length?moves.reduce((sum,j)=>sum+pegLuck(board^j.mask,memo),0)/moves.length:0;
  memo.set(board,p);
  return p;
}

// v2: 11 to 13 pegs, keeping the board where random play fails most often. Saves from before v2 keep v1.
export function dailyPegs(day, version=2){
  if(version!==2)return dailyPegsV1(day);
  let best=null;
  for(let k=0;k<12;k++){
    const puzzle=reversePegs(dailyRandom(day,'pegs-v2:'+k),10+k%3);
    if(!puzzle)continue;
    const luck=pegLuck(puzzle.board);
    if(!best||luck<best.luck)best={...puzzle,luck};
  }
  return best ? {board:best.board, solution:best.solution} : dailyPegsV1(day);
}

function reversePegs(random, target){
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
  return expand(1 << (random(25)),[]);
}

function dailyPegsV1(day){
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
