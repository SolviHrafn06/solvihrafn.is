
import {rareCategories} from './rare-data.mjs';
import {rarePacks} from './rare-packs.mjs';
import {countries} from './rare-world.mjs';

export const TURNS=7, ROUND_MS=25000, READ_MS=3000;
const themes=['world','local','nature','table','culture','sport','science'];
const originalThemes=['world','science','local','science','world','local','table','science','science','science','world','science','sport','science'];
const simplify=v=>v.normalize('NFKD').toLowerCase().replace(/\p{Mark}/gu,'').replaceAll('ð','d').replaceAll('þ','th').replaceAll('æ','ae').replaceAll('œ','oe');
export const normalize=v=>simplify(v).replaceAll('++','plusplus').replaceAll('#','sharp').replace(/[^\p{L}\p{N}]/gu,'');
function hash(s){let n=2166136261;for(const c of String(s)){n=Math.imul(n^c.codePointAt(0),16777619);}return n>>>0;}
function shuffle(values,seed){
 const arr=[...values];let n=hash(seed);
 for(let i=arr.length-1;i>0;i--){
   n=(Math.imul(n,1664525)+1013904223)>>>0;
   const j=Math.floor(n/4294967296*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];
 }
 return arr;
}
export function parseRows(raw){
 const used=new Set(),list=[];
 for(const row of raw.trim().split('\n')){
  const [a,b=a]=row.split('|'),en=a.split('~')[0],is=b.split('~')[0],key=normalize(en);
  if(!key||used.has(key))continue;
  used.add(key);
  list.push({en,is,aliases:[...new Set([...a.split('~'),...b.split('~')].map(normalize).filter(Boolean))]});
 }
 return list;
}
const base=[
 ...rareCategories.map(([en,is,prompt,icePrompt,raw],i)=>({theme:originalThemes[i],en,is,prompt,icePrompt,raw})),
 ...rarePacks,
];
const miscAliases={US:'USA~US~United States of America',GB:'UK~Britain~Great Britain',CZ:'Czech Republic',TL:'East Timor',CI:'Ivory Coast',CV:'Cape Verde',TR:'Turkey',SZ:'Swaziland',MM:'Burma',KR:'Republic of Korea',KP:'DPRK',LA:'Lao PDR'};
const countryRaw=rows=> rows.map(([code,en,is])=>en+(miscAliases[code]?'~'+miscAliases[code]:'')+'|'+is).join('\n');
base.push({theme:'world',en:'Countries',is:'Lönd',prompt:'Name a country.',icePrompt:'Nefndu land.',raw:countryRaw(countries),tag:'countries'});
for(const [en,is,where] of [
 ['Europe','Evrópu',r=>r[3]==='Europe'],['Africa','Afríku',r=>r[3]==='Africa'],
 ['Asia','Asíu',r=>r[3]==='Asia'],['the Americas','Ameríku',r=>r[3]==='North America'||r[3]==='South America'],
 ['Oceania','Eyjaálfu',r=>r[3]==='Oceania'],['the Caribbean','Karíbahafinu',r=>r[4]==='Caribbean'],
 ['South America','Suður-Ameríku',r=>r[3]==='South America'],['Eastern Africa','Austur-Afríku',r=>r[4]==='Eastern Africa'],
 ['Western Africa','Vestur-Afríku',r=>r[4]==='Western Africa'],['Western Asia','Vestur-Asíu',r=>r[4]==='Western Asia'],
 ['Southeast Asia','Suðaustur-Asíu',r=>r[4]==='South-Eastern Asia'],['Southern Europe','Suður-Evrópu',r=>r[4]==='Southern Europe'],
 ['Northern Europe','Norður-Evrópu',r=>r[4]==='Northern Europe'],
]){
 base.push({theme:'world',en:'Geography',is:'Landafræði',prompt:'Name a country in '+en+'.',icePrompt:'Nefndu land í '+is+'.',raw:countryRaw(countries.filter(where)),tag:'countries-'+en});
}
for(const [lo,hi] of [[0,1],[1,5],[5,15],[15,40],[40,100],[100,1500]]){
 const en=lo===0?'fewer than 1 million people':lo===100?'at least 100 million people':lo+' to under '+hi+' million people';
 const is=lo===0?'færri en milljón íbúa':lo===100?'að minnsta kosti 100 milljónir íbúa':lo+' til tæplega '+hi+' milljónir íbúa';
 base.push({theme:'world',en:'Population',is:'Íbúafjöldi',prompt:'Name a country with '+en+' (Natural Earth snapshot).',icePrompt:'Nefndu land með '+is+' (miðað við tölur Natural Earth).',raw:countryRaw(countries.filter(r=>r[5]>=lo*1e6&&r[5]<hi*1e6)),tag:'population-'+lo});
}
const elementSymbols='H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og'.split(' ');
for(let lo=1;lo<=118;lo+=12){
 const hi=Math.min(118,lo+11);
 const set=new Set(elementSymbols.slice(lo-1,hi).map(normalize));
 const raw=rareCategories[1][4].split('\n').filter(row=>row.split('|')[0].split('~').slice(1).some(a=>set.has(normalize(a)))).join('\n');
 base.push({theme:'science',en:'Periodic table',is:'Lotukerfið',prompt:'Name an element with atomic number '+lo+'–'+hi+'.',icePrompt:'Nefndu frumefni með sætistöluna '+lo+'–'+hi+'.',raw,tag:'elements-'+lo});
}
function variants(pack){
 const entries=parseRows(pack.raw);
 const group={en:pack.en,is:pack.is,prompt:pack.prompt,icePrompt:pack.icePrompt,theme:pack.theme};
 const questions=[],seen=new Set();
 const id=(pack.tag??pack.en).toLowerCase()+':'+hash(pack.prompt);
 function add(code,en,is,items,pattern=false){
   if(items.length<7)return;
   const shape=items.map(e=>e.en).join('|');
   if(seen.has(shape))return;
   seen.add(shape);
   questions.push({...group,id:id+':'+code,prompt:en,icePrompt:is,entries:items,pattern});
 }
 add('all',pack.prompt,pack.icePrompt,entries);
 if(entries.length<16||pack.tag)return questions;
 // For mechanical constraints, the name is unambiguous in both translations.
 const local=pack.theme==='local';
 const en=pack.prompt+(local?' Use the Icelandic spelling: ':' Use the English name: '),is=pack.icePrompt+(local?' Miðaðu við íslenska heitið: ':' Miðaðu við enska heitið: ');
 const names=entries.map(e=>[e,local?e.is.normalize('NFC').toLowerCase().replace(/[^\p{L}]/gu,''):simplify(e.en).replace(/[^a-z]/g,'')]);
 function addFilter(code,enRule,isRule,check){
  const items=names.filter(([,n])=>check(n)).map(([e])=>e);
  if(items.length<8||items.length>entries.length*.8)return;
  add(code,en+enRule+'.',is+isRule+'.',items,true);
 }
 for(const l of local?'aábcdðeéfghiíjklmnoópqrstuúvwxyýzþæö':'abcdefghijklmnopqrstuvwxyz'){
  const c=l.toUpperCase();
  addFilter('start-'+l,'starts with '+c,'það byrjar á '+c,n=>n.startsWith(l));
  addFilter('last-'+l,'ends in '+c,'það endar á '+c,n=>n.endsWith(l));
  if('aeiouynrstlkm'.includes(l)){
   addFilter('has-'+l,'contains the letter '+c,'í því er bókstafurinn '+c,n=>n.includes(l));
   addFilter('no-'+l,'does not contain '+c,'í því er ekki bókstafurinn '+c,n=>!n.includes(l));
  }
 }
 for(let count=3;count<=13;count++){
  addFilter('len-'+count,'has exactly '+count+' letters (ignore spaces and punctuation)','í því eru nákvæmlega '+count+' bókstafir (bil og greinarmerki teljast ekki með)',n=>n.length===count);
 }
 if(!local)for(const [a,b] of [['A','F'],['G','L'],['M','R'],['S','Z'],['A','M'],['N','Z']]){
  addFilter('start-'+a+b,'starts with a letter from '+a+' to '+b,'það byrjar á bókstaf frá '+a+' til '+b,n=>n[0]>=a.toLowerCase()&&n[0]<=b.toLowerCase());
 }
 return questions;
}
const banks=base.map(variants).filter(b=>b.length);
const alle=banks.flat();
export const PROMPT_COUNT=alle.length, BASE_COUNT=banks.length;
function grade(question,seed){
 const {entries}=question,n=entries.length;
 // Pick a featured answer from the deep end, but not always the last entry.
 const gemIndex=n-1-hash(seed+question.id)%Math.max(1,Math.floor(n*.15));
 const result=entries.map((e,i)=>{
  const percentile=i/(n-1);
  const score=i===gemIndex?100:percentile>=.79?85:percentile>=.58?60:percentile>=.34?30:percentile>=.15?15:10;
  return {...e,score};
 });
 const lookup=new Map();
 // A canonical name always takes precedence over somebody else's alias.
 result.forEach(e=>{for(const name of [e.en,e.is])if(!lookup.has(normalize(name)))lookup.set(normalize(name),e);});
 result.forEach(e=>{for(const name of e.aliases)if(!lookup.has(name))lookup.set(name,e);});
 return {...question,entries:result,gem:result[gemIndex],lookup};
}
const anchor=Date.UTC(2026,11,7);
const dayNumber=day=>Math.floor((Date.parse(day+'T00:00:00Z')-anchor)/86400000)||0;
const mod=(i,n)=>((i%n)+n)%n;
function lanesFor(pattern){
 return themes.map(theme=>{
  const groups=shuffle(banks.filter(bank=>bank[0].theme===theme).map(bank=>shuffle(bank.filter(q=>q.pattern===pattern),'v1:'+bank[0].id)).filter(b=>b.length),'v1:'+theme+pattern);
  const order=[];
  for(let i=0;i<Math.max(...groups.map(g=>g.length));i++){
   for(const g of groups)if(g[i])order.push(g[i]);
  }
  return order;
 });
}
const facts=lanesFor(false), patterns=lanesFor(true);
// Three spelling constraints and four fact prompts per dive. Each theme advances independently.
function dailyQuestions(day){
 const offset=dayNumber(day),cycle=Math.floor(offset/7),index=mod(offset,7);
 return themes.map((_,lane)=>{
   const patterned=(i)=>lane===i||lane===(i+2)%7||lane===(i+4)%7;
   const pattern=patterned(index);
   let prior=0;
   for(let i=0;i<index;i++)if(patterned(i))prior++;
   const pick=pattern?cycle*3+prior:cycle*4+index-prior;
   const deck=(pattern?patterns:facts)[lane];
   return deck[mod(pick,deck.length)];
 });
}
export const dailyLineup=day=>dailyQuestions(day).map(q=>q.id);
export function dailyDive(day){
 return shuffle(dailyQuestions(day),'order:'+day).map(q=>grade(q,day));
}
export function unlimitedDive(day,seed){
 const today=new Set(dailyQuestions(day).map(q=>q.id));
 const patternLanes=shuffle(themes,seed).slice(0,3);
 const q=themes.map((theme,i)=>{
  const deck=(patternLanes.includes(theme)?patterns:facts)[i].filter(p=>!today.has(p.id));
  return deck[hash(seed+'|'+theme)%deck.length];
 });
 return shuffle(q,seed).map(x=>grade(x,seed));
}
function typo(a,b){
 if(Math.abs(a.length-b.length)>1)return false;
 if(a.length===b.length){
   const pos=[];for(let i=0;i<a.length;i++)if(a[i]!==b[i])pos.push(i);
   return pos.length===1||(pos.length===2&&pos[1]===pos[0]+1&&a[pos[0]]===b[pos[1]]&&a[pos[1]]===b[pos[0]]);
 }
 if(a.length<b.length)[a,b]=[b,a];
 let i=0;while(i<b.length&&a[i]===b[i])i++;
 return a.slice(i+1)===b.slice(i);
}
export function findAnswer(question,input){
 const s=input.trim(),keys=[normalize(s),normalize(s.replace(/^(?:an?|the|ég held að það sé)\s+/iu,''))];
 for(const key of keys){const exact=question.lookup.get(key);if(exact)return {entry:exact,adjusted:false};}
 const matches=new Set();
 for(const key of new Set(keys.filter(k=>k.length>=6))){
  for(const [alias,entry] of question.lookup){
   if(alias.length>=6&&typo(key,alias))matches.add(entry);
   if(matches.size>1)return null;
  }
 }
 return matches.size===1?{entry:matches.values().next().value,adjusted:true}:null;
}
export function secondsLeft(deadline,now){return Math.min(ROUND_MS/1000,Math.max(0,Math.ceil((deadline-now)/1000)));}
