import food from './trivia-food.mjs';
import {wildlife,space} from './trivia-nature.mjs';
import {iceland,icelandExpansion,games} from './trivia-places.mjs';
import {inventions,instruments} from './trivia-inventions.mjs';
import bluffs from './trivia-bluffs.mjs';
import {icelandMore} from './trivia-iceland-more.mjs';
import {randomFor,shuffle} from './puzzles.mjs';

const pair=(en,is)=>({en,is});
const parse=raw=>raw.trim().split('\n').map(row=>row.split('|'));
const clues=raw=>parse(raw).map(([group,en,is,te,ti,ce,ci])=>({group,answer:pair(en,is),first:pair(te,ti),second:pair(ce,ci)}));
export const topics={
  'food-atlas':{cards:clues(food),color:'#b34c23',symbol:'✷',label:pair('Around the table','Umhverfis borðið')},
  'wild-talents':{cards:clues(wildlife),color:'#258174',symbol:'✳',label:pair('Field notes','Náttúrubókin'),source:['Smithsonian Ocean','https://ocean.si.edu/ocean-life']},
  'iceland-uncovered':{cards:clues(iceland),color:'#4a71af',symbol:'◬',label:pair('Out and about','Út um land'),source:['Visit Iceland','https://www.visiticeland.com/']},
  'game-worlds':{cards:clues(games),color:'#8754a2',symbol:'⟡',label:pair('Save point','Vistunarstaður')},
  'space-files':{cards:clues(space),color:'#445bab',symbol:'◌',label:pair('Mission notes','Leiðangursbókin'),source:['NASA Science','https://science.nasa.gov/solar-system/solar-system-facts/']},
  'invention-desk':{cards:clues(inventions),color:'#a06527',symbol:'⌁',label:pair('From the archive','Úr safninu'),source:['Smithsonian: Lemelson Center','https://invention.si.edu/']},
  'soundcheck':{cards:clues(instruments),color:'#9c4367',symbol:'♫',label:pair('On stage','Á sviðinu'),source:['The Met: Musical Instruments','https://www.metmuseum.org/about-the-met/collection-areas/musical-instruments']},
  'fact-or-fox':{color:'#ab5234',symbol:'?',label:pair('Find the bluff','Finndu lygina'),cards:parse(bluffs).map(([en,is,ae,ai,be,bi,ce,ci,de,di])=>({
    answer:pair(ce,ci),prompt:pair(en,is),options:[pair(ae,ai),pair(be,bi),pair(ce,ci)],explanation:pair(de,di)
  }))},
};

// Iceland Uncovered decks: 1 original, 2 from 2026-12-17 (40 places), 3 from 2026-12-18 (80 places).
// A saved round keeps the deck it started on, because answers are stored as option indices.
export const latestDeck=3;
export function deckFor(id,day,saved=latestDeck){
  if(id!=='iceland-uncovered')return 1;
  return Math.min(saved,day>='2026-12-18'?3:day>='2026-12-17'?2:1);
}

export function triviaFor(id,day,deck=latestDeck){
  const topic=topics[id];
  if(!topic)throw Error('Unknown trivia game '+id);
  deck=deckFor(id,day,deck);
  const deckRandom=randomFor('trivia:'+id);
  const utcDay=Math.floor(Date.parse(day+'T00:00:00Z')/86400000);
  let sorted,offset;
  if(deck===3){
    // New places first, then the first 40: sixteen days without a repeat.
    const known=[...topic.cards,...clues(icelandExpansion)];
    sorted=[...shuffle(clues(icelandMore),randomFor('trivia:'+id+':3')),...shuffle(known,randomFor('trivia:'+id+':3b'))];
    offset=(utcDay-Date.UTC(2026,11,18)/86400000)*5;
  } else {
    const additions=deck===2?shuffle(clues(icelandExpansion),deckRandom):[];
    const debut=additions.splice(0,5);
    sorted=[...debut,...shuffle([...topic.cards,...additions],deckRandom)];
    offset=deck===2?(utcDay-Date.UTC(2026,11,17)/86400000)*5:utcDay*7;
  }
  const start=((offset%sorted.length)+sorted.length)%sorted.length;
  const r=randomFor(id+':'+day);
  return Array.from({length:5},(_,index)=>{
    const card=sorted[(start+index)%sorted.length];
    let options;
    if(card.options)options=shuffle(card.options,r);
    else {
      const related=shuffle(sorted.filter(other=>other!==card&&other.group===card.group),r);
      const others=shuffle(sorted.filter(other=>other!==card&&other.group!==card.group),r);
      options=shuffle([card.answer,...[...related,...others].slice(0,3).map(other=>other.answer)],r);
    }
    return {...card,options,correct:options.findIndex(option=>option.en===card.answer.en)};
  });
}

export function triviaPoints(correct,hint){
  return correct?(hint?2:3):0;
}

