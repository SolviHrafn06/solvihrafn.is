// This engine only sees a fictitious answer for the lifetime of the current page.
export const MAX_INPUT = 64;

const clues = [
  ['tide','The sea rises and falls. Use the English four-letter word.','Sjórinn flæðir og fjarar. Notaðu enska orðið, fjórir stafir.'],
  ['mint','A herb, a green shade, and a place where coins are made. Four letters.','Kryddjurt, grænn litur og þar sem mynt er slegin. Enskt orð, fjórir stafir.'],
  ['kiwi','Both a fuzzy fruit and a flightless bird. Four letters.','Bæði loðinn ávöxtur og ófleygur fugl. Enskt orð, fjórir stafir.'],
  ['moss','A soft green carpet on a damp rock. Four letters.','Mjúkt grænt teppi á rökum steini. Enskt orð, fjórir stafir.'],
  ['glow','The soft light a firefly gives off. Four letters.','Dauft ljós sem eldfluga gefur frá sér. Enskt orð, fjórir stafir.'],
  ['echo','A sound that comes back to you. Four letters.','Hljóð sem skilar sér aftur til þín. Enskt orð, fjórir stafir.'],
  ['fern','A leafy plant that unfurls in a spiral. Four letters.','Planta sem vindur ofan af laufunum í spíral. Enskt orð, fjórir stafir.'],
  ['dusk','The fading light just after sunset. Four letters.','Dauft ljós rétt eftir sólsetur. Enskt orð, fjórir stafir.'],
  ['lava','Molten rock that has reached the surface. Four letters.','Bráðið berg sem hefur náð upp á yfirborðið. Enskt orð, fjórir stafir.'],
  ['pear','A fruit with a narrow neck and a wide base. Four letters.','Ávöxtur sem er mjór efst og breiður neðst. Enskt orð, fjórir stafir.'],
  ['salt','The white crystals that make seawater taste the way it does. Four letters.','Hvítir kristallar sem gefa sjónum bragðið. Enskt orð, fjórir stafir.'],
  ['rust','The reddish coating that forms on weathered iron. Four letters.','Rauðleita húðin sem myndast á járni úti í veðri. Enskt orð, fjórir stafir.'],
];
const stamps = ['NE','VK','BR','AL','ST','MY','KU','FR','GL','HV','TX','SK'];
const specials = '!?+=';
function hash(s) {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  h ^= h >>> 16;
  return h >>> 0;
}
export function passwordPuzzle(day) {
  const num = hash('seal:'+day);
  const [word,en,is] = clues[num % clues.length];
  const stamp = stamps[hash('stamp:'+day)%stamps.length];
  const symbol = specials[hash('symbol:'+day)%specials.length];
  const a = 2 + hash('left:'+day)%7, b = 2 + hash('right:'+day)%7;
  const length = 14 + hash('length:'+day)%4;
  const suffix = String.fromCharCode(97+hash('tail:'+day)%26);
  const candidate = stamp+symbol+a+word+b+symbol+suffix+'Q'+suffix;
  const example = candidate.slice(0,-3)+'x'.repeat(length-candidate.length)+candidate.slice(-3);
  return {word,clue:{en,is},stamp,symbol,total:a+b,length,example};
}
export function passwordChecks(input,p) {
  const digits=[...input.matchAll(/[0-9]/g)].map(m=>Number(m[0]));
  const pos=input.indexOf(p.word), after=pos+p.word.length;
  const first=input.at(-3), middle=input.at(-2), last=input.at(-1);
  return [
    input.length>=6,
    /^[A-Za-z0-9!?+=]+$/.test(input),
    /[A-Z]/.test(input)&&/[a-z]/.test(input),
    input.startsWith(p.stamp),
    input.includes(p.word),
    digits.length===2&&digits[0]+digits[1]===p.total,
    pos>0&&/[0-9]/.test(input.at(pos-1))&&after<input.length&&/[0-9]/.test(input.at(after)),
    [...input].filter(c=>specials.includes(c)).length===2&&input.split(p.symbol).length===3,
    !!first&&!!middle&&/[a-z]/.test(first)&&/[A-Z]/.test(middle)&&last===first,
    input.length===p.length
  ];
}
