import {readFileSync,writeFileSync} from 'node:fs';
import {alphabet} from './logic.mjs';

export function headwords(xml) {
 const byWord = new Map();
 let entries = 0;
 const valid = new RegExp('^['+alphabet+']{5}$');
 for (const [, id, block] of xml.matchAll(/<LexicalEntry id="isord_(\d+)">([\s\S]*?)<\/LexicalEntry>/g)) {
  entries++;
  const lemma = block.match(/<Lemma>([\s\S]*?)<\/Lemma>/)?.[1];
  for(const [,raw] of lemma?.matchAll(/<feat att="writtenForm" val="([^"]+)"\s*\/>/g) ?? []){
   const word = raw.normalize('NFC').trim().toLowerCase();
   if(!valid.test(word))continue;
   const ids=byWord.get(word)??new Set();
   ids.add(Number(id));
   byWord.set(word,ids);
  }
 }
 return {entries,headwords:Object.fromEntries([...byWord].sort(([a],[b])=>a<b?-1:a>b?1:0).map(([word,ids])=>[word,[...ids]]))};
}

if(process.argv[2]){
 const xml=readFileSync(process.argv[2],'utf8');
 if(!xml.includes('<name>CC BY-SA 4.0</name>')||!xml.includes('<dateIssued>2023-12-12</dateIssued>'))throw Error('Expected the 2023-12-12 CC BY-SA snapshot');
 const result=headwords(xml);
 if(result.entries<55000||Object.keys(result.headwords).length<2000)throw Error('Unexpected dictionary size');
 writeFileSync(new URL('./ino-headwords.json',import.meta.url),JSON.stringify({edition:'2023-12-12',...result})+'\n');
 const bin=JSON.parse(readFileSync(new URL('./words.json',import.meta.url),'utf8'));
 const old=new Set(bin.guesses), words=Object.keys(result.headwords);
 const additions=words.filter(word=>!old.has(word));
 console.log({inspected:result.entries,eligible:words.length,additions:additions.length,total:new Set([...old,...words]).size,examples:additions.slice(0,7)});
}

