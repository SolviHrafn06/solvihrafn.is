import { dailyRandom } from './puzzles.mjs';

const words = {
  en: [
    ['cabin', 'A small house in the woods'], ['cider', 'A drink made from apples'], ['flute', 'An instrument you blow across'],
    ['shark', 'A fish with rows of teeth'], ['pearl', 'A gem made inside an oyster'], ['whale', 'The biggest animal in the sea'],
    ['torch', 'A light you hold in your hand'], ['glove', 'It keeps your fingers warm'], ['crown', 'A king might wear one'],
    ['bread', 'What you toast for breakfast'], ['olive', 'A fruit often pressed for oil'], ['lemon', 'A sour yellow fruit'],
    ['melon', 'Cantaloupe is a type of this fruit'], ['spice', 'Cinnamon, for example'], ['sauce', 'Ketchup is one kind'],
    ['stone', 'A small rock'], ['dunes', 'Hills made of sand'], ['ridge', 'A long, narrow mountain crest'],
    ['amber', 'Fossilised tree resin'], ['orbit', 'The path a moon follows'], ['comet', 'An icy visitor with a tail'],
    ['tiger', 'A big cat with stripes'], ['zebra', 'A black-and-white animal in the horse family'], ['otter', 'A river animal that floats on its back'],
    ['maple', 'The leaf on Canada’s flag'], ['tulip', 'A spring flower grown from a bulb'], ['poppy', 'A flower worn on Remembrance Day'],
    ['screw', 'A metal fastener with a thread'], ['hinge', 'What a door swings on'], ['chalk', 'What you write on a blackboard with'],
    ['piano', 'An instrument with black and white keys'], ['viola', 'A string instrument slightly bigger than a violin'], ['tempo', 'The speed of a piece of music'],
    ['cello', 'A big string instrument played sitting down'], ['brush', 'A tool with bristles'], ['paint', 'What goes on the brush before you colour a wall'],
    ['cable', 'A thick wire or bundle of wires'], ['clock', 'It tells the time'], ['drill', 'A tool for making holes'],
    ['honey', 'The sweet stuff bees make'], ['yeast', 'What makes dough rise'], ['flour', 'Ground grain used to bake bread'],
    ['eagle', 'A large bird of prey, often seen on flags'], ['goose', 'A waterbird that honks'], ['robin', 'A garden bird with a red breast'],
    ['stamp', 'A small sticker that pays for postage'], ['quilt', 'A blanket made by sewing layers together'], ['stove', 'An appliance you cook on'],
  ],
  is: [
    ['hellir', 'Náttúrulegt holrúm í fjalli eða hrauni'], ['gítar', 'Hann er oftast með sex strengi'], ['hanski', 'Fer á höndina þegar það er kalt'],
    ['hvalur', 'Stórt spendýr sem lifir í sjónum'], ['perla', 'Getur myndast inni í ostru'], ['fálki', 'Ránfugl með oddhvassa vængi sem veiðir aðra fugla'],
    ['stóll', 'Húsgagn sem einn situr á'], ['sófi', 'Mjúkt sæti fyrir fleiri en einn'], ['borð', 'Húsgagn sem má leggja diskana á'],
    ['steinn', 'Lítill klettur'], ['hraun', 'Bráðið berg sem kemur úr eldfjalli'], ['sandur', 'Fíngerð korn í fjörunni'],
    ['kaffi', 'Drykkur úr ristuðum baunum'], ['mjólk', 'Hvítur drykkur úr kú'], ['safi', 'Drykkur sem má kreista úr appelsínu'],
    ['panda', 'Svartur og hvítur björn sem étur bambus'], ['sebra', 'Röndótt dýr af hestaætt'], ['otur', 'Loðið dýr af marðarætt sem syndir vel'],
    ['úlpa', 'Hlý yfirhöfn, oft með hettu'], ['húfa', 'Heldur höfði og eyrum heitum'], ['treyja', 'Íþróttamaður er oft í henni með númer á bakinu'],
    ['bolli', 'Lítið ílát með haldi fyrir kaffi'], ['gaffall', 'Áhald með tindum sem þú borðar með'], ['skeið', 'Áhald sem hentar til að borða súpu'],
    ['píanó', 'Hljóðfæri með svörtum og hvítum lyklum'], ['flauta', 'Hljóðfæri sem þú blæst í'], ['tromma', 'Hljóðfæri sem þú slærð á'],
    ['pítsa', 'Flatur brauðbotn með sósu og osti'], ['smjör', 'Gult álegg sem er unnið úr rjóma'], ['sykur', 'Sætt hráefni sem þú setur í köku'],
    ['málning', 'Fer á vegginn til að breyta litnum'], ['hamar', 'Verkfæri til að reka nagla í spýtu'], ['borvél', 'Rafmagnsverkfæri til að gera göt'],
    ['eyja', 'Land sem er umkringt vatni'], ['foss', 'Vatn sem fellur fram af brún'], ['jökull', 'Stór ísmassi sem hreyfist hægt'],
    ['gler', 'Gegnsætt efni í gluggum'], ['pappír', 'Efnið sem er oftast skrifað á'], ['ull', 'Hár af kind, notað í peysur'],
    ['líkami', 'Allt frá höfði niður í tær'], ['hjarta', 'Líffærið sem dælir blóði'], ['lungu', 'Líffærin sem taka við lofti þegar þú andar'],
    ['skák', 'Borðspil með kóngum og drottningum'], ['bolti', 'Kringlóttur hlutur sem þú getur kastað eða sparkað'], ['kuldi', 'Andstæðan við hita'],
    ['póstur', 'Bréf og pakkar sem eru send á milli staða'], ['klukka', 'Tæki sem sýnir hvað tímanum líður'], ['hnífur', 'Áhald með egg sem sker mat'],
  ],
};

const ladders = {
  en: [
    'cold cord card ward warm | word worm core care ware',
    'lead load goad gold | lend land lord road',
    'head heal teal tell tall tail | held herd hell hail heat hear',
    'slow glow grow grew brew | show snow flow blew brow',
    'fish fist list lost cost coat | mist most post past fast cast',
    'play plan clan clam cram crab | clay clap clip crib',
    'mate late lane line link pink | make lake lime like pine',
    'moon morn born barn bark dark | moor boon book darn dart',
    'heat seat seal teal tell toll | meat meal real deal fell doll',
    'cat cot dot dog bog bag | bat rat rot hot hat log',
    'ship shop chop crop crow | chip chin shin shot stop blow',
    'foot food fold cold cord | fool coal goal gold lord',
  ],
  is: [
    'sól sál mál mát bát bít bíl | sár mól bál ból',
    'von vor var far fár sár sál | van för fór',
    'mús hús hás lás lán | lýs mýs háð lag',
    'lás las lat mat | lag láð lax lát',
    'hús hás hár sár sál | mús hýs lás lög',
    'mál mal sal dal | sel sól sár',
    'kaka baka bala bila bíla | taka haka sala dala',
    'bera vera vara fara | bora pera sara',
  ],
};

export function normalizeWord(text) {
  return String(text).trim().normalize('NFC').toLowerCase();
}

function dayNumber(day) {
  return Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000);
}
function index(n, length) {
  return ((n % length) + length) % length;
}

export function dailyWords(day, locale, id) {
  const list = words[locale] ?? words.is;
  const offset = id === 'scrambles' ? 0 : Math.floor(list.length / 2);
  const start = dayNumber(day) * 3 + offset;
  const next = dailyRandom(day, id + ':' + locale + ':v1');
  return Array.from({length:3}, (_, i) => {
    const [answer, clue] = list[index(start+i, list.length)];
    const letters = [...answer];
    if (id === 'missing') {
      const first = next(letters.length);
      const candidates = letters.map((_, at) => at).filter(at => at !== first);
      const separate = candidates.filter(at => Math.abs(at-first) > 1);
      const pool = separate.length ? separate : candidates;
      const holes = [first, pool[next(pool.length)]].sort((a,b)=>a-b);
      return {answer, clue, shown: letters.map((letter, at)=>holes.includes(at) ? '' : letter), entry: holes.map(at=>letters[at]).join('')};
    }
    const shown = letters.slice();
    for (let j = shown.length - 1; j > 0; j--) {
      const k = next(j + 1);
      [shown[j], shown[k]] = [shown[k], shown[j]];
    }
    if (shown.join('') === answer) {
      const k = shown.findIndex(letter=>letter!==shown[0]);
      [shown[k], shown[0]] = [shown[0], shown[k]];
    }
    return {answer, clue, shown, entry:answer};
  });
}

export function oneLetterApart(from, to) {
  return from.length === to.length && [...from].filter((c,i)=>c!==to[i]).length === 1;
}

export function shortestLadder(start, goal, words) {
  const queue = [[start]];
  const seen = new Set([start]);
  for (let i=0; i<queue.length; i++) {
    const path = queue[i];
    if (path.at(-1) === goal) return path;
    for (const w of words) {
      if (!seen.has(w) && oneLetterApart(path.at(-1), w)) {
        seen.add(w);
        queue.push([...path,w]);
      }
    }
  }
  return null;
}

export function dailyLadder(day, locale) {
  const deck = ladders[locale] ?? ladders.is;
  const n = dayNumber(day);
  const entry = deck[index(n, deck.length)];
  const [main, extras] = entry.split(' | ').map(group=>group.split(' '));
  const backwards = index(Math.floor(n / deck.length),2) === 1;
  const start = backwards ? main.at(-1) : main[0];
  const goal = backwards ? main[0] : main.at(-1);
  const words = [...new Set([...main,...extras])].filter(w=>w.length===start.length).sort((a,b)=>a.localeCompare(b,locale));
  return {start, goal, words, best:shortestLadder(start,goal,words).length-1};
}

export function restorePath(value, puzzle) {
  const path = [puzzle.start];
  if (!Array.isArray(value)) return path;
  for (const w of value.slice(1)) {
    if (path.at(-1) === puzzle.goal || path.includes(w) || !puzzle.words.includes(w) || !oneLetterApart(path.at(-1),w)) break;
    path.push(w);
  }
  return path;
}
