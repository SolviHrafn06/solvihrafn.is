import {createReadStream,writeFileSync,readFileSync} from 'node:fs';
import {createInterface} from 'node:readline';
if(!process.argv[2])throw Error('Pass path to SHsnid.csv');
const words=new Set(), headwords=new Set();
const valid=/^[aábdðeéfghiíjklmnoóprstuúvxyýþæö]{5}$/;
for await (const row of createInterface({input:createReadStream(process.argv[2]),crlfDelay:Infinity})){
 const [base,,kind,usage,form]=row.split(';',6);
 if(usage!=='alm'||!['kk','kvk','hk','lo','so','ao'].includes(kind))continue;
 if(valid.test(base)){headwords.add(base);words.add(base);}
 if(valid.test(form))words.add(form);
}
const manual=readFileSync(new URL('./familiar.txt',import.meta.url),'utf8').trim().split(/\s+/);
const answers=[...new Set(manual)].filter(w=>headwords.has(w));
let state=0x52e1dc7d;
for(let i=answers.length-1;i>1;i--){
 state^=state<<13; state^=state>>>17; state^=state<<5;
 const j=1+(state>>>0)%i;
 [answers[i],answers[j]]=[answers[j],answers[i]];
}
if(words.size<3000||answers.length<100)throw Error('Unexpected bank size '+words.size+' / '+answers.length);
writeFileSync(new URL('./words.json',import.meta.url),JSON.stringify({answers,guesses:[...words].sort()})+'\n');
console.log({answers:answers.length,guesses:words.size});
