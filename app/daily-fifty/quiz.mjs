import districts from './quiz-country-outlines.json' with { type: 'json' };
import { movies } from './quiz-movies.mjs';

export const GUESS_LIMIT = 6;
const extra = {
  GB: ['Britain', 'Great Britain', 'United Kingdom', 'UK', 'U.K.', 'Bretland', 'Stóra-Bretland'],
  US: ['USA', 'US', 'United States of America', 'Bandaríki', 'Bandaríkin', 'Bandaríki Norður-Ameríku', 'Bandaríki Ameríku', 'Ameríka', 'America'],
  CZ: ['Czech Republic', 'Tékkland', 'Tékkneska lýðveldið'],
  TR: ['Turkey', 'Türkiye', 'Tyrkland'],
  MK: ['Macedonia', 'Makedónía', 'North Macedonia', 'Norður-Makedónía'],
  MM: ['Burma', 'Búrma', 'Myanmar', 'Mjanmar'],
  CV: ['Cape Verde', 'Cabo Verde', 'Grænhöfðaeyjar'],
  VN: ['Vietnam', 'Viet Nam', 'Víetnam'],
  CI: ['Ivory Coast', "Côte d'Ivoire", 'Fílabeinsströndin'],
  AE: ['United Arab Emirates', 'UAE', 'Sameinuðu arabísku furstadæmin'],
  KR: ['South Korea', 'Republic of Korea', 'Suður-Kórea'],
  KP: ['North Korea', 'DPRK', 'Norður-Kórea'],
  CG: ['Republic of the Congo', 'Congo-Brazzaville', 'Lýðveldið Kongó'],
  CD: ['Democratic Republic of the Congo', 'DR Congo', 'DRC', 'Congo-Kinshasa', 'Austur-Kongó', 'Lýðstjórnarlýðveldið Kongó'],
  CN: ["People's Republic of China", 'PRC', 'Alþýðulýðveldið Kína'],
  NZ: ['Aotearoa', 'New Zealand', 'Nýja-Sjáland', 'Nýja Sjáland'],
  ZA: ['South Africa', 'RSA', 'Suður-Afríka'],
  NL: ['Holland', 'Netherlands', 'The Netherlands', 'Holland og Frísland', 'Niðurlönd'],
  GE: ['Republic of Georgia', 'Georgía'],
};
export const countries = districts.map(([id,is,en,clue]) => ({ id, is, en, clue, aliases: extra[id] ?? [] }));
export const films = movies.map(([en,clue,...aliases]) => ({ id: en, is: en, en, clue, aliases }));
export const quizKinds = {
  'country-outlines': { country:true, entries:countries, seed:0x14333a2 },
  'movie-emoji': { country:false, entries:films, seed:0xa98f41e },
};

export function normalGuess(s) {
  return String(s ?? '').trim().toLowerCase().normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .replace(/[þðæøßœ]/g, c => ({þ:'th',ð:'d',æ:'ae',ø:'o',ß:'ss',œ:'oe'})[c])
    .replace(/[^\p{L}\p{N}]+/gu, '');
}
const names = entry => [entry.en,entry.is,...entry.aliases];
const countryIds=new Set(countries.map(entry=>entry.id));
const aliases=entries=>new Map(entries.flatMap(entry=>names(entry).map(name=>[normalGuess(name),entry])));
const countryNames=aliases(countries),movieNames=aliases(films);
export function triedGuess(guesses,input,answer){
  const bank=countryIds.has(answer.id)?countryNames:movieNames;
  const key=value=>{
    const norm=normalGuess(value);
    return bank.get(norm)??norm;
  };
  const next=key(input);
  return guesses.some(guess=>key(guess)===next);
}
export function movieHint(title){
  return title.replace(/[\p{L}\p{N}]/gu,(letter,index)=>index===0?letter:'•');
}
export function isAnswer(input, entry) {
  const norm = normalGuess(input);
  return norm.length >= 2 && names(entry).some(name => normalGuess(name) === norm);
}
export function suggest(input, entries, locale) {
  const needle = normalGuess(input);
  if (needle.length < 2) return [];
  return entries.map(entry => {
    const label = entry[locale], normalized = normalGuess(label);
    const candidates = names(entry).map(normalGuess);
    const rank = normalized === needle ? 0 : candidates.includes(needle) ? 1 :
      normalized.startsWith(needle) ? 2 : candidates.some(n=>n.startsWith(needle)) ? 3 :
      candidates.some(n=>n.includes(needle)) ? 4 : 5;
    return { label, rank };
  }).filter(choice=>choice.rank < 5).sort((a,b)=>a.rank-b.rank || a.label.localeCompare(b.label, locale)).slice(0,6);
}
function shuffled({entries,seed}) {
  const result = [...entries];
  let state = seed;
  for(let i=result.length-1;i>0;i--){
    state ^= state << 13; state ^= state >>> 17; state ^= state << 5;
    const j = (state >>> 0) % (i+1);
    [result[i],result[j]]=[result[j],result[i]];
  }
  return result;
}
const cycles = Object.fromEntries(Object.entries(quizKinds).map(([id,spec])=>[id,shuffled(spec)]));
export function puzzleFor(id,day) {
  const i = Math.floor(Date.parse(day+'T00:00:00Z')/86400000);
  const sequence = cycles[id];
  if (!sequence || !Number.isFinite(i)) return null;
  return sequence[(i%sequence.length+sequence.length)%sequence.length];
}
export function readTries(value, answer) {
  if (value?.answer !== answer.id || !Array.isArray(value?.guesses)) return [];
  return value.guesses.slice(0,GUESS_LIMIT).filter(guess=>typeof guess==='string' && guess.length <= 130);
}
export function addGuess(guesses,input,answer) {
  const next = input.trim().slice(0,130), norm = normalGuess(next);
  if(norm.length < 2 || guesses.length >= GUESS_LIMIT || triedGuess(guesses,next,answer)) return null;
  const played = [...guesses,next];
  return { guesses:played, status:isAnswer(next,answer) ? 'solved' : played.length>=GUESS_LIMIT ? 'ended' : 'started' };
}
export function quizShare(title, day, count, status, href) {
  const boxes = '⬜'.repeat(Math.max(0,count-(status==='solved'?1:0))) + (status==='solved'?'🟩':'❌');
  return title+' · '+day+' '+(status==='solved'?count:'X')+'/'+GUESS_LIMIT+'\n'+boxes+'\nhttps://solvihrafn.is'+href;
}


