export const alphabet='aábdðeéfghiíjklmnoóprstuúvxyýþæö';
export const length=5, tries=6;
export const dayKey=(now=new Date())=>now.toISOString().slice(0,10);
export const word=value=>value.normalize('NFC').trim().toLowerCase();
export const validLetter=letter=>letter.length===1&&alphabet.includes(letter);
const epoch=Date.UTC(2026,11,5);
export function dailyAnswer(date,answers){
 const day=Math.floor((Date.parse(date+'T00:00:00Z')-epoch)/86400000);
 return answers[((day%answers.length)+answers.length)%answers.length];
}
export function grade(guess,answer){
 const result=Array(length).fill('absent'), counts=new Map();
 for(let i=0;i<length;i++){
  if(guess[i]===answer[i])result[i]='exact';
  else counts.set(answer[i],(counts.get(answer[i])??0)+1);
 }
 for(let i=0;i<length;i++){
  if(result[i]!=='exact'&&counts.get(guess[i])>0){
   result[i]='present';
   counts.set(guess[i],counts.get(guess[i])-1);
  }
 }
 return result;
}
export function status(guesses,answer,gaveUp=false){
 return guesses.at(-1)===answer?'solved':(gaveUp||guesses.length>=tries)?'ended':guesses.length?'started':'new';
}
export function restore(raw,answer,dictionary){
 try {
  const value=JSON.parse(raw);
  if(!Array.isArray(value?.guesses)||value.guesses.length>tries)return [];
  const result=[];
  for(const item of value.guesses){
   if(typeof item!=='string'||!dictionary.has(item)||result.includes(answer))return [];
   result.push(item);
  }
  return result;
 }catch{return [];}
}
export function restoreRound(raw,answer,dictionary){
 const guesses=restore(raw,answer,dictionary);
 let gaveUp=false;
 try{
  const saved=JSON.parse(raw);
  gaveUp=saved?.gaveUp===true&&Array.isArray(saved.guesses)&&saved.guesses.length===guesses.length&&status(guesses,answer)!=='solved';
 }catch{}
 return {guesses,gaveUp};
}
export function share(date,guesses,answer,en=false,gaveUp=false){
 const state=status(guesses,answer,gaveUp);
 if(state==='new'||state==='started')return '';
 const symbols={exact:'🟩',present:'🟨',absent:'⬜'};
 return [
  (en?'Daily Slang · ':'Orð dagsins · ')+date.split('-').reverse().join('.')+' · '+(state==='solved'?guesses.length:'X')+'/6',
  ...guesses.map(guess=>grade(guess,answer).map(mark=>symbols[mark]).join('')),
  'https://solvihrafn.is/'+(en?'daily-slang/':'ord-dagsins/'),
 ].join('\n');
}
