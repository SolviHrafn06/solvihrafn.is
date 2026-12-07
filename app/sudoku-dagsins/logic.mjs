const N=9, cells=81, digits=(1<<N)-1;
const indexes=Array.from({length:cells},(_,i)=>i);
const row=i=>Math.floor(i/N), col=i=>i%N, box=i=>Math.floor(row(i)/3)*3+Math.floor(col(i)/3);
const sameUnit=(a,b)=>row(a)===row(b)||col(a)===col(b)||box(a)===box(b);
const peers=indexes.map(i=>indexes.filter(j=>i!==j&&sameUnit(i,j)));
export const dayKey=(now=new Date())=>now.toISOString().slice(0,10);
export const noteBit=n=>1<<(n-1);
export const padNumbers=[1,2,3,4,5,6,7,8,9];
const count=new Uint8Array(1<<N);
for(let i=1;i<count.length;i++)count[i]=count[i>>1]+(i&1);

function randomFrom(key){
 let seed=2166136261;
 for(const ch of key)seed=Math.imul(seed^ch.charCodeAt(0),16777619);
 return ()=>{seed=(seed+0x6d2b79f5)|0;let a=Math.imul(seed^seed>>>15,1|seed);a^=a+Math.imul(a^a>>>7,61|a);return ((a^a>>>14)>>>0)/4294967296;};
}
function shuffle(items,random){
 const result=[...items];
 for(let i=result.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[result[i],result[j]]=[result[j],result[i]];}
 return result;
}
export function solve(input,limit=2,random=null){
 const results=[], grid=[...input], rows=new Array(N).fill(0), cols=rows.slice(), boxes=rows.slice();
 if(grid.length!==cells||grid.some(n=>!Number.isInteger(n)||n<0||n>9))return results;
 function set(i,bit){rows[row(i)]^=bit;cols[col(i)]^=bit;boxes[box(i)]^=bit;}
 function choices(i){return digits&~(rows[row(i)]|cols[col(i)]|boxes[box(i)]);}
 for(const i of indexes){
  if(!grid[i])continue;
  const bit=noteBit(grid[i]);if(!(choices(i)&bit))return results;set(i,bit);
 }
 function search(){
  let best=-1, possible=0, size=10;
  for(const i of indexes){
   if(grid[i])continue;
   const bits=choices(i), n=count[bits];
   if(!n)return;
   if(n<size){best=i;possible=bits;size=n;if(n===1)break;}
  }
  if(best<0){results.push(grid.slice());return;}
  const candidates=padNumbers.filter(n=>possible&noteBit(n));
  for(const n of random?shuffle(candidates,random):candidates){
   const bit=noteBit(n);
   grid[best]=n;set(best,bit);
   search();
   grid[best]=0;set(best,bit);
   if(results.length>=limit)return;
  }
 }
 search();return results;
}
export function generateSudoku(date){
 const random=randomFrom('sudoku-v1:'+date);
 const solution=solve(new Array(cells).fill(0),1,random)[0], givens=solution.slice();
 let remaining=cells;
 const start=shuffle(indexes.slice(0,41),random);
 for(const i of start){
  const j=cells-1-i, removed=i===j?1:2;
  if(remaining-removed<35)continue;
  givens[i]=0;givens[j]=0;
  if(solve(givens).length===1)remaining-=removed;
  else {givens[i]=solution[i];givens[j]=solution[j];}
 }
 return {givens,solution};
}
export const freshRun=givens=>({values:givens.slice(),notes:new Array(cells).fill(0)});
export function restore(raw,givens){
 try{
  const {values,notes}=JSON.parse(raw);
  if(values.length!==cells||notes.length!==cells)return freshRun(givens);
  if(givens.some((n,i)=>!Number.isInteger(values[i])||values[i]<0||values[i]>9||n&&values[i]!==n||
   !Number.isInteger(notes[i])||notes[i]<0||notes[i]>digits||values[i]!==0&&notes[i]!==0))return freshRun(givens);
  return {values,notes};
 }catch{return freshRun(givens);}
}
export function move(run,givens,index,n,pencil=false){
 if(!Number.isInteger(index)||index<0||index>=cells||givens[index]||!Number.isInteger(n)||n<0||n>9)return run;
 const {values,notes}=run;
 if(pencil&&n&&values[index])return run;
 if(!pencil&&n&&values[index]===n||!n&&!values[index]&&!notes[index])return run;
 const result={values:values.slice(),notes:notes.slice()};
 if(pencil&&n){result.notes[index]^=noteBit(n);return result;}
 result.values[index]=n;result.notes[index]=0;
 if(n)for(const peer of peers[index])result.notes[peer]&=~noteBit(n);
 return result;
}
export function conflicts(values){
 return new Set(indexes.filter(i=>values[i]&&peers[i].some(j=>values[j]===values[i])));
}
export const completed=(run,solution)=>run.values.every((n,i)=>n===solution[i]);
export const relatedTo=(a,b)=>b>=0&&sameUnit(a,b);
export function offsetCell(i,key){
 let r=row(i),c=col(i);
 if(key==='ArrowUp')r=(r+8)%9;
 else if(key==='ArrowDown')r=(r+1)%9;
 else if(key==='ArrowLeft')c=(c+8)%9;
 else if(key==='ArrowRight')c=(c+1)%9;
 return r*9+c;
}
export const shareText=(date,en=false)=>en ? 'Daily Sudoku · '+date+'\n✓ Solved\nhttps://solvihrafn.is/daily-sudoku/' : 'Sudoku dagsins · '+date.split('-').reverse().join('.')+'\n✓ Leyst\nhttps://solvihrafn.is/sudoku-dagsins/';
