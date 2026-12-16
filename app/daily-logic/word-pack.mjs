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

// Added after 2026-12-16. Earlier dates keep the original lists so saved rounds still match.
const moreWords = {
  en: [
    ['anchor', 'Dropped from a ship to hold it in place'], ['basket', 'A woven container for a picnic'], ['candle', 'A wax stick with a wick'],
    ['donkey', 'A long-eared relative of the horse'], ['falcon', 'A very fast bird of prey'], ['garlic', 'A strong-smelling bulb used in cooking'],
    ['helmet', 'It protects your head on a bike'], ['island', 'Land with water all around it'], ['jacket', 'A short coat'],
    ['kettle', 'You boil water in it'], ['ladder', 'You climb its rungs to reach the roof'], ['magnet', 'It pulls iron towards it'],
    ['napkin', 'You wipe your mouth with it at dinner'], ['orange', 'A citrus fruit and a colour'], ['parrot', 'A colourful bird that can copy speech'],
    ['rabbit', 'A burrowing animal with long ears'], ['saddle', 'The seat on a horse'], ['turnip', 'A round root vegetable'],
    ['velvet', 'A soft fabric with a short, thick pile'], ['walnut', 'A nut with a wrinkled shell'], ['bridge', 'It carries a road across a river'],
    ['cactus', 'A spiny desert plant'], ['dragon', 'A fire-breathing beast of legend'], ['jungle', 'A thick tropical forest'],
    ['marble', 'A small glass ball, or a polished stone'], ['pencil', 'A writing tool with graphite inside'], ['rocket', 'It launches spacecraft'],
    ['spider', 'It spins a web'], ['violin', 'A string instrument held under the chin'], ['window', 'A pane of glass in a wall'],
    ['wizard', 'A magician in a fairy tale'], ['yogurt', 'A thick food made from fermented milk'], ['beach', 'A sandy strip by the sea'],
    ['cloud', 'It floats in the sky and can bring rain'], ['daisy', 'A small white flower with a yellow centre'], ['frost', 'Ice crystals on a cold morning'],
    ['grape', 'Wine is made from this fruit'], ['house', 'A building where people live'], ['igloo', 'A dome made of snow blocks'],
    ['juice', 'A drink squeezed from fruit'], ['koala', 'An Australian animal that eats eucalyptus'], ['llama', 'A woolly animal from the Andes'],
    ['mango', 'A sweet tropical fruit with a large stone'], ['nurse', 'Cares for patients in a hospital'], ['ocean', 'The Atlantic is one'],
    ['pizza', 'Flat dough baked with toppings'], ['queen', 'A female monarch'], ['river', 'Fresh water flowing to the sea'],
    ['snake', 'A reptile with no legs'], ['train', 'It runs on rails'], ['uncle', 'Your parent’s brother'],
    ['bacon', 'Salty strips of cured pork'], ['camel', 'A desert animal with one or two humps'], ['puppy', 'A young dog'],
    ['kayak', 'A narrow boat paddled with a double blade'], ['lunch', 'The meal in the middle of the day'], ['medal', 'A prize hung around a winner’s neck'],
    ['novel', 'A long work of fiction'], ['onion', 'A vegetable that can make you cry'], ['radio', 'A device for listening to broadcasts'],
    ['salad', 'A cold dish of leaves and vegetables'], ['tooth', 'Something a dentist checks'], ['world', 'The whole Earth'],
    ['yacht', 'A sailing boat for leisure'], ['berry', 'A small juicy fruit like a blueberry'], ['chair', 'A seat with four legs and a back'],
    ['dance', 'Moving to music'], ['fence', 'A barrier around a garden'], ['ghost', 'A spooky spirit'],
    ['jelly', 'A wobbly dessert'], ['knife', 'A cutting tool at the dinner table'], ['mouse', 'A small rodent, or a computer pointer'],
    ['sheep', 'An animal that gives wool'], ['thumb', 'The short, thick finger'], ['vowel', 'A, E, I, O or U'],
    ['waltz', 'A ballroom dance in three-four time'], ['bench', 'A long seat in a park'], ['crane', 'A tall machine that lifts heavy loads'],
    ['flame', 'The bright part of a fire'], ['globe', 'A round map of the Earth'], ['jewel', 'A precious stone'],
    ['lemur', 'A primate from Madagascar with a ringed tail'], ['nutmeg', 'A spice grated from a hard seed'], ['pepper', 'A spice that can make you sneeze'],
    ['squid', 'A sea animal with ten arms'], ['tennis', 'A racket sport played over a net'], ['attic', 'The room under the roof'],
    ['puzzle', 'Something to solve, like this game'], ['castle', 'A fortress with towers and walls'], ['meadow', 'A field of grass and wildflowers'],
    ['hammer', 'A tool for hitting nails'], ['button', 'It fastens your shirt'], ['carrot', 'An orange root vegetable'],
    ['dolphin', 'A clever sea mammal that clicks and whistles'], ['feather', 'Birds are covered in these'], ['blanket', 'A warm cover for a bed'],
    ['thunder', 'The rumble after lightning'], ['compass', 'It points north'], ['lantern', 'A lamp with a protective case'],
  ],
  is: [
    ['bátur', 'Lítið fley sem flýtur á vatni'], ['bíll', 'Farartæki á fjórum hjólum'], ['hestur', 'Dýr sem getur farið á tölti'],
    ['kisa', 'Gæludýr sem malar'], ['hundur', 'Gæludýr sem geltir'], ['kind', 'Dýr sem gefur ull'],
    ['lundi', 'Sjófugl með litríkan gogg'], ['þorskur', 'Algengur nytjafiskur við Ísland'], ['eldfjall', 'Fjall sem getur gosið'],
    ['goshver', 'Hver sem þeytir vatni hátt upp í loftið'], ['rigning', 'Vatn sem fellur úr skýjunum'], ['snjór', 'Hvít úrkoma á veturna'],
    ['vindur', 'Loft á hreyfingu'], ['tungl', 'Lýsir upp næturhimininn og breytir um lögun'], ['stjarna', 'Lýsandi punktur á næturhimni'],
    ['þoka', 'Ský sem liggur niðri við jörð'], ['fjall', 'Hátt landsvæði með tindi'], ['fjara', 'Ströndin þegar sjórinn hefur dregið sig til baka'],
    ['kirkja', 'Hús þar sem messað er'], ['skóli', 'Þangað fara börn til að læra'], ['bókasafn', 'Þar færðu bækur lánaðar'],
    ['penni', 'Skriffæri með bleki'], ['blýantur', 'Skriffæri sem má stroka út'], ['skæri', 'Áhald með tveimur blöðum sem klippir'],
    ['lykill', 'Hann opnar lás'], ['gluggi', 'Gler í vegg sem hleypir birtu inn'], ['hurð', 'Þú opnar hana til að ganga inn í herbergi'],
    ['koddi', 'Mjúkur púði undir höfuðið í rúminu'], ['sæng', 'Hlý ábreiða í rúmi'], ['spegill', 'Þú sérð sjálfan þig í honum'],
    ['lampi', 'Ljósgjafi á borði'], ['kerti', 'Vax með kveik sem logar'], ['eldavél', 'Tæki með hellum sem þú eldar á'],
    ['ísskápur', 'Heldur matnum köldum'], ['brauð', 'Bakað úr hveiti og geri'], ['ostur', 'Unninn úr mjólk og oft skorinn í sneiðar'],
    ['epli', 'Rauður eða grænn ávöxtur sem vex á tré'], ['banani', 'Gulur ávöxtur sem þú afhýðir'], ['gulrót', 'Appelsínugult rótargrænmeti'],
    ['kartafla', 'Hnýði sem er oft soðið og borðað með fiski'], ['laukur', 'Grænmeti sem fær þig til að tárast'], ['súpa', 'Heitur réttur sem þú borðar með skeið'],
    ['kaka', 'Sætt bakkelsi í afmælum'], ['rjómi', 'Feitasti hluti mjólkurinnar, oft þeyttur'], ['skyr', 'Íslensk mjólkurafurð, oft borðuð með bláberjum'],
    ['pylsa', 'Oft borin fram í brauði með sinnepi'], ['vatn', 'Glær drykkur úr krananum'], ['sokkur', 'Fer á fótinn undir skónum'],
    ['skór', 'Fer á fótinn þegar þú ferð út'], ['buxur', 'Flík með tveimur skálmum'], ['peysa', 'Hlý flík, oft prjónuð úr ull'],
    ['trefill', 'Langur klútur um hálsinn'], ['vettlingur', 'Hlý flík á höndina þar sem þumallinn er sér'], ['regnhlíf', 'Þú heldur henni yfir höfðinu í rigningu'],
    ['hjól', 'Farartæki með pedölum'], ['flugvél', 'Flytur farþega milli landa í lofti'], ['lest', 'Farartæki sem ekur á teinum'],
    ['skip', 'Stórt farartæki á hafinu'], ['strætó', 'Gulur vagn sem stoppar á biðstöðvum'], ['fiðla', 'Strengjahljóðfæri sem er leikið á með boga'],
    ['söngur', 'Tónlist sem kemur úr munninum'], ['dans', 'Hreyfing í takt við tónlist'], ['leikhús', 'Þar standa leikarar á sviði'],
    ['fótbolti', 'Íþrótt þar sem aðeins markmaðurinn má nota hendurnar'], ['sund', 'Íþrótt sem er stunduð í laug'], ['skíði', 'Þú rennir þér á þeim niður brekku'],
    ['tjald', 'Svefnstaður úr dúk í útilegu'], ['kort', 'Mynd af landi sem hjálpar þér að rata'], ['áttaviti', 'Hann vísar í norður'],
    ['tönn', 'Tannlæknir gerir við hana'], ['auga', 'Þú sérð með því'], ['eyra', 'Þú heyrir með því'],
    ['hönd', 'Á henni eru fimm fingur'], ['fótur', 'Þú stendur á honum'], ['köttur', 'Dýr sem veiðir mýs'],
    ['refur', 'Eina landspendýrið sem var á Íslandi áður en menn komu'], ['hreindýr', 'Dýr með horn sem lifir á Austurlandi'], ['kría', 'Fugl sem goggar í höfuð þeirra sem koma nálægt hreiðrinu'],
    ['hrafn', 'Stór svartur fugl'], ['kónguló', 'Hún spinnur vef'], ['fiðrildi', 'Skordýr með litríka vængi'],
    ['býfluga', 'Hún býr til hunang'], ['blóm', 'Það vex og ilmar, til dæmis rós'], ['mosi', 'Mjúkur gróður sem þekur hraunið'],
    ['eldur', 'Logar og gefur hita'], ['sjór', 'Saltvatnið sem umlykur Ísland'], ['bréf', 'Skrifað á pappír og sent í umslagi'],
    ['sími', 'Tæki sem þú hringir úr'], ['tölva', 'Tæki með lyklaborði og skjá'], ['myndavél', 'Hún tekur myndir'],
    ['veski', 'Geymir peninga og kort'], ['kóróna', 'Konungur ber hana á höfðinu'], ['drottning', 'Kona sem ríkir yfir landi'],
    ['riddari', 'Hermaður á hesti í brynju, og líka taflmaður'], ['dreki', 'Ævintýravera sem spýr eldi'], ['norn', 'Kona í ævintýrum sem kann að galdra'],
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
const moreLadders = {
  en: [
    'bake bike like line fine fire | bale lake lime file fame',
    'wind wine mine mile mild | wide wild mind mint wire',
    'rain gain gait wait want | ruin pain main went wart',
    'sand band bend bead bear | send said head beer hand',
    'milk mile mole hole hold | mill silk male hale bold',
    'tree free flee fled feed seed | fret flea feel weed',
    'rose rise wise wide hide | nose rope ride hire wire',
    'boat coat cost most mist | goat moat cast mast mint',
    'hand hard card cord word | band land herd ward lord',
    'pig big bag bat cat | peg bog rag rat cot',
    'sun son sin pin pen | run fun tin ten pan',
    'hot hit sit sip sap | hat pot pit tip lap',
    'rock sock sick silk sill | rack lock sack sulk mill',
    'kite bite bile bale ball | bike mile tale bell',
    'leaf loaf load road roam | lead leak toad roar foal',
    'ring rang rank tank talk | sing king sang tack walk',
    'love live line lane land | dove lore life lone sand',
    'star scar scan span spin | stir sour scab spit spun',
  ],
  is: [
    'rós rás rán ráð | bás lán ból sól',
    'bær bar bað bak | tak hár bál',
    'gata gáta láta lána | gæta máta bata lata',
    'vika vita lita lifa | rita líta vina hita',
    'saga sala hala hola | mala gala dala hana',
    'vín vík vök rök | sín rík lík sök',
    'list last lest gest | fast gist mest',
    'gull full fall fell | bull ball',
  ],
};
const legacy = day => day <= '2026-12-16';
const pool = (base, more, day, locale) => {
  const list = base[locale] ?? base.is;
  return legacy(day) ? list : [...list, ...(more[locale] ?? more.is)];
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
  const list = pool(words, moreWords, day, locale);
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
  const deck = pool(ladders, moreLadders, day, locale);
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
