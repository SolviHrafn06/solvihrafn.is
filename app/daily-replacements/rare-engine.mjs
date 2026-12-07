import {rareCategories} from './rare-data.mjs';
export const RARE_TURNS=7;
export const RARE_CATEGORIES=rareCategories.length;
export const rareNormalize=value=>value.normalize('NFKD').toLowerCase().replace(/\p{Mark}/gu,'').replace(/ð/g,'d').replace(/þ/g,'th').replace(/æ/g,'ae').replace(/œ/g,'oe').replace(/[^\p{L}\p{N}]/gu,'');
const patterns=rareCategories.map(([title,iceTitle,prompt,icePrompt,raw],index)=>{
  const lookup=new Map();
  const rows=raw.trim().split('\n');
  const entries=rows.map((row,id)=>{
    const [en,is=en]=row.split('|');
    const [english]=en.split('~'),[icelandic]=is.split('~');
    const score=5+Math.round(94*(id/(rows.length-1))**0.83);
    const aliases=[...new Set([...en.split('~'),...is.split('~')].map(rareNormalize).filter(Boolean))];
    const entry={id,en:english,is:icelandic,score};
    for(const alias of aliases)if(!lookup.has(alias))lookup.set(alias,entry);
    return entry;
  });
  return {index,title,iceTitle,prompt,icePrompt,entries,lookup,gem:entries[Math.floor(entries.length*.84)]};
});
const anchor=Date.UTC(2026,11,7);
const cycle=i=>patterns[((i%patterns.length)+patterns.length)%patterns.length];
export const rareFor=day=>{
  const offset=Math.floor((Date.parse(day+'T00:00:00Z')-anchor)/86400000)||0;
  const puzzle=cycle(offset), replay=Math.floor(offset/RARE_CATEGORIES);
  const extras=puzzle.entries.filter(e=>e.score>=80&&e.id!==puzzle.gem.id);
  const featured=[puzzle.gem,...extras], index=((replay%featured.length)+featured.length)%featured.length;
  return index===0?puzzle:{...puzzle,gem:featured[index]};
};
export const rarePractice=(p,offset)=>cycle(p.index+offset);
function adjacentTypo(a,b){
  if(!a||!b||Math.abs(a.length-b.length)>1)return false;
  if(a.length===b.length){
    let first=-1,last=-1,changes=0;
    for(let i=0;i<a.length;i++)if(a[i]!==b[i]){if(first<0)first=i;last=i;changes++;}
    return changes===1||(changes===2&&last===first+1&&a[first]===b[last]&&a[last]===b[first]);
  }
  if(a.length<b.length)[a,b]=[b,a];
  let i=0;while(i<b.length&&a[i]===b[i])i++;
  return a.slice(i+1)===b.slice(i);
}
export function rareLookup(puzzle,input){
  const key=rareNormalize(input);
  const exact=puzzle.lookup.get(key);
  if(exact)return {entry:exact,adjusted:false};
  if(key.length<5)return null;
  const matched=new Set();
  for(const [word,entry] of puzzle.lookup){
    if(word.length>=5&&adjacentTypo(key,word))matched.add(entry);
    if(matched.size>1)return null;
  }
  if(matched.size===1)return {entry:matched.values().next().value,adjusted:true};
  return null;
}
export function rareStats(puzzle,ids){
  const seen=new Set(ids);
  const entries=ids.map(id=>puzzle.entries[id]).filter(Boolean);
  const points=entries.reduce((sum,e)=>sum+e.score,0)+(seen.has(puzzle.gem.id)?30:0);
  return {entries,points,gemFound:seen.has(puzzle.gem.id)};
}
