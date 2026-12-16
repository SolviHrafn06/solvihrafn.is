import { dailyRandom } from '../daily-logic/puzzles.mjs';

export const clean = input => String(input ?? '').normalize('NFC').toLocaleLowerCase().replace(/[^\p{L}]/gu,'');
export const alphabet = locale => [...(locale==='en'?'abcdefghijklmnopqrstuvwxyz':'aábdðeéfghiíjklmnoóprstuúvxyýþæö')];
const num = day => Math.floor(Date.parse(day + 'T00:00:00Z') / 86400000);
const mod = (a,b) => (a % b + b) % b;
const byDay = (list,day) => list[mod(num(day),list.length)];

const crosswords = {
  en:[
    [['men','are','pat'],['Plural of man','“We ___ here”','A gentle tap with an open hand'],['Directions on paper','A period of history','Mesh you can catch fish with']],
    [['men','are','paw'],['Plural of man','“How ___ you?”','A cat’s foot'],['It shows which roads to take','Age, as in “the digital ___”','Not old']],
    [['gem','are','sat'],['A jewel','The plural of “is”','Was in a chair'],['A stove fuel','An age or epoch','Ran into someone for the first time']],
    [['gem','are','pat'],['A cut ruby or diamond','“They ___ almost here”','Tap gently'],['An opening between two things','The Victorian ___','Came face to face with']],
    [['gem','are','pan'],['A precious stone','“Where ___ they?”','What you fry an egg in'],['A break in a fence','Period of history','“Man” in the plural']],
    [['sap','era','wet'],['Liquid that flows through a tree','The modern ___','Soaked, not dry'],['Join fabric with a needle and thread','“We ___ ready”','A small tap']],
    [['dog','ore','get'],['Puppy grown up','Rock mined for metal','Receive'],['A Labrador or beagle','Natural source of metal','Obtain']],
    [['pie','ice','eel'],['Dessert with a crust','What a freezer makes','A long, slippery fish'],['Apple ___','Cubes in a cold drink','An electric ___']],
  ],
  is:[
    [['fær','afi','gat'],['Hún ___ gjöf á afmælinu','Pabbi pabba','Op á sokknum'],['Námsgrein','Temja sér færni með endurtekningu','Bók eða skrifað verk']],
    [['gæs','ása','tal'],['Fugl sem hvæsir ef komið er of nálægt','Á spilaborðinu voru tveir ___','Orð sem fólk talar saman'],['Ráðgáta','Koma einhverjum úr jafnvægi','Við leigðum stóran ___']],
    [['haf','æfa','lit'],['Atlantshaf er víðáttumikið ___','Endurtaka til að verða betri','Hann valdi bláan ___'],['Aftasti hluti fótar','Pabbi mömmu','Það sem þú klæðist']],
    [['kýr','ása','tak'],['Dýrið sem baular','Í spilastokknum eru fjórir ___','Gríptu fast; náðu góðu ___'],['Glöð og fjörug','Fiskur sem oft er hafður í soðningu','Ég ___ höfuðið við hurðina']],
    [['lím','æsa','sat'],['Notað til að festa pappír saman','Gera einhvern æstan','Hún ___ á stólnum'],['Get lesið: „Ég er ___ á íslensku“','Kæla afla með ís','Hún eldaði góðan ___']],
    [['mat','æfa','til'],['Hún bjó til ___ handa fjölskyldunni','Ætlar að ___ sig fyrir tónleika','Komdu ___ mín'],['Hún er ___ kona, heiðvirt og góð','Faðir móður eða föður','Samtal er eins konar ___']],
    [['læs','ísa','tal'],['Kann að lesa','Geyma fisk í ís','Ég heyri ___ úr næsta herbergi'],['Ég ___ út um gluggann','Æsa upp mannfjöldann','Stórt herbergi: „Við komum í auðan ___“']],
    [['hæl','ýsa','sag'],['Skórinn nuddaði ___ minn','Fiskur náskyldur þorski','Smáar agnir sem verða til þegar tré er sagað'],['Ég ___ gesti heima hjá mér','Koma rólegum manni í uppnám','Söngur, tónverk']],
  ],
};
export function crossword(day,locale) {
  const [rows,across,down]=byDay(crosswords[locale],day);
  const width=rows[0].length, size=width*rows.length;
  const grid=[...rows.join('')];
  const numbers=Array.from({length:width},(_,i)=>i);
  const rowClues=rows.map((_,i)=>({id:'a'+i, number:i===0?1:width+i, clue:across[i], cells:numbers.map(j=>i*width+j)}));
  const colClues=numbers.map(i=>({id:'d'+i, number:i+1, clue:down[i], cells:rows.map((_,j)=>j*width+i)}));
  return {grid,width,size,rowClues,colClues};
}

const sayings = {
  en:['A smooth sea never made a skilled sailor','A watched pot never boils','The early bird catches the worm','A stitch in time saves nine','A picture is worth a thousand words','Better late than never','Actions speak louder than words','Where there is smoke there is fire','Many hands make light work','Measure twice cut once','A rolling stone gathers no moss','The proof of the pudding is in the eating','Barking dogs seldom bite','The pen is mightier than the sword','One swallow does not make a summer','The best things in life are free'],
  is:['Margur er knár þótt hann sé smár','Oft veltir lítil þúfa þungu hlassi','Eplið fellur sjaldan langt frá eikinni','Eftir storminn lægir sjóinn','Betra er seint en aldrei','Allt er gott sem endar vel','Á morgun segir sá lati','Sameinaðir stöndum vér sundraðir föllum vér','Sjaldan er ein báran stök','Fall er fararheill','Svo lengi lærir sem lifir','Hver er sinnar gæfu smiður','Dramb er falli næst','Ekki er allt gull sem glóir','Hvert upphaf er erfitt','Oft kemur góður þá getið er'],
};

function shuffled(list,next) {
  const out=[...list];
  for(let i=out.length-1;i>0;i--){const j=next(i+1);[out[i],out[j]]=[out[j],out[i]];}
  return out;
}
export function cryptogram(day, locale) {
  const quote=byDay(sayings[locale],day);
  const plain=[...quote.toLowerCase()];
  const letters=[...new Set(plain.filter(c=>/\p{L}/u.test(c)))];
  const next=dailyRandom(day,'fifty-crypto:'+locale);
  const mixed=shuffled(letters,next);
  const offset=1+next(mixed.length-1);
  const solution=Object.fromEntries(mixed.map((c,i)=>[mixed[(i+offset)%mixed.length],c]));
  const code=Object.fromEntries(Object.entries(solution).map(([a,b])=>[b,a]));
  const encoded=plain.map(c=>code[c]??c);
  const mostUsed=letters.reduce((a,b)=>plain.filter(c=>c===a).length>=plain.filter(c=>c===b).length?a:b);
  return {quote,encoded,solution,given:code[mostUsed]};
}
export function cipherMove(mapping, tile, letter, puzzle) {
  if (!Object.hasOwn(puzzle.solution,tile)||tile===puzzle.given||letter===puzzle.solution[puzzle.given]) return mapping;
  const next={...mapping};
  if (!letter) delete next[tile];
  else if(Object.values(mapping).includes(letter))return mapping;
  else next[tile]=letter;
  return next;
}

const hunts = {
  en:[
    ['star pots stun live','star rats arts pots stop tops spot live evil veil stun nuts'],
    ['time item rail tale','time item rail tale tile tear tire team lime meal mail real'],
    ['note care slip mend','note care slip mend tore dire alms'],
    ['lamp dart town sire','lamp dart town sire lawn dawn tore row'],
    ['bark earn task dome','bark earn task dome dark barn darn tarn'],
    ['cold warm fire turn','cold warm fire turn wire fine farm form'],
    ['game park dish rest','game park dish rest dark rare date dais'],
    ['word hunt read tale','word hunt read tale road ward hard rate'],
  ],
  is:[
    ['hest land bátí rósa','hest land bát rós rósa and lest lán stál ást'],
    ['fisk húsí laxá fara','fisk hús lax fara far ask ásar afla húsa'],
    ['svar borð húsí lamá','svar borð hús lam var orð varð síða'],
    ['elta jóla árni sólú','elta jóla árni sól jól elt járn allt sár'],
    ['elda ofan vatn sand','elda ofan vatn sand eld fan and dal'],
    ['stól húsí hand fata','stól hús hand fata and hús húsa fat'],
    ['gler bein sand ullí','gler bein sand ull and tein stein enda'],
    ['mýsa húsa sóla mála','mýsa húsa sóla mála mýs hús sól mál'],
  ],
};
export function near(a,b,width=4) {
  return a!==b && Math.abs(a%width-b%width)<=1 && Math.abs(Math.floor(a/width)-Math.floor(b/width))<=1;
}
export function huntPath(grid,word) {
  function walk(path,i){
    if(i===word.length)return path;
    for(let j=0;j<grid.length;j++){
      if(grid[j]!==word[i]||path.includes(j)||path.length&&!near(path.at(-1),j))continue;
      const found=walk([...path,j],i+1);
      if(found)return found;
    }
    return null;
  }
  return walk([],0);
}
export function wordHunt(day,locale) {
  const [letters,words]=byDay(hunts[locale],day);
  const grid=[...letters.replaceAll(' ','')];
  const solutions=[...new Set(words.split(' '))].filter(w=>w.length>=3&&huntPath(grid,w));
  const goal=Math.min(5,solutions.length);
  return {grid,solutions,goal};
}

const rebuses = {
  en:[
    ['stack',['HEAD','HEELS'],['head over heels']],
    ['inside',['CYCLE','CYCLE','CYCLE'],['tricycle']],
    ['stack',['MIND','MATTER'],['mind over matter']],
    ['stack',['LINES','READ','LINES'],['read between the lines','reading between the lines']],
    ['inside',['THINK'],['think inside the box','thinking inside the box']],
    ['line',['I','I'],['eye to eye','see eye to eye']],
    ['small',['PRINT'],['small print','fine print']],
    ['line',['YOU','JUST','ME'],['just between you and me','between you and me']],
    ['inside',['WATER'],['water tank','tank of water']],
    ['stack',['WEATHER','ME'],['under the weather']],
  ],
  is:[
    ['stack',['VEÐUR','ÉG'],['undir veðrinu']],
    ['line',['ORÐ','ÉG','ORÐ'],['á milli orða','milli orða']],
    ['stack',['HUGUR','EFNI'],['hugur yfir efni']],
    ['inside',['KASSI'],['kassi í kassa','kassi innan í kassa']],
    ['stack',['MÚS','FJALL'],['mús á fjalli','mús á fjallinu']],
    ['stack',['HÖFUÐ','HÆLAR'],['höfuð yfir hæla','yfir höfuð og hæla']],
    ['line',['ÞÚ','BARA','ÉG'],['bara á milli okkar','bara á milli þín og mín','á milli þín og mín']],
    ['inside',['VATN'],['vatnstankur','vatn í tanki','vatn í kassa']],
    ['stack',['TRÉ','ÉG'],['undir trénu','undir tré']],
    ['line',['LÍNA','LESA','LÍNA'],['lesa á milli línanna','lesa milli línanna']],
  ],
};
export function rebus(day,locale) {
  const [mode,tokens,answers]=byDay(rebuses[locale],day);
  return {mode,tokens,answers,hint:byDay(rebusHints[locale],day)};
}

const rebusHints={
  en:[
    'Where is the head in relation to the heels?',
    'Count the cycles. Think of a vehicle with that many wheels.',
    'Which word is above the other? Think of willpower.',
    'Where does the verb sit relative to the two identical words?',
    'The frame matters. Where is the thought happening?',
    'Say the letters aloud. Think of two people agreeing.',
    'Notice the size of the type. Where might you find hidden conditions?',
    'Which word separates the two people? Think of a secret.',
    'What container could hold the liquid in the frame?',
    'Where am I in relation to the weather? Think of feeling ill.',
  ],
  is:[
    'Hvar er ég miðað við veðrið? Hugsaðu um veikindi.',
    'Hvað stendur sitt hvorum megin við mig?',
    'Hvort er ofar, hugurinn eða efnið?',
    'Ramminn er líka hluti af myndinni. Hvað er inni í honum?',
    'Hvar situr litla dýrið?',
    'Hvort er ofar, höfuðið eða hælarnir?',
    'Hvað stendur á milli okkar? Hugsaðu um leyndarmál.',
    'Hvað gæti geymt vökvann innan rammans?',
    'Hvar stend ég miðað við tréð?',
    'Hvar er sögnin miðað við línurnar tvær?',
  ],
};

const boxes = {
  en:[
    'brick keyboard dwarf','storm magic crown','flash honey yacht','trump plant tiger',
    'cloud dream mouse','whale eagle ember','plant track kite','beach house eager',
  ],
  is:[
    'fiskur reykur rós','flaska afi iðja askur','sápa alda askur rót','hestur rófa akur',
    'kátur reykur rót','mjólk kaka askur','bolti iðja askur','rák kápa askur',
  ],
};
const extras = {
  en:'able acid acre air alert ant arch arm art ash bake bark bat beet bench bold bone book bore born brake break cart chain chair char charm chase cheat chest chin clip clock coat corn crab crane cream crop crow dark dash dear deck den dent dial dirt dish dock door dot draw drill ear earn east echo edge eel elm end era even ever fact farm fast fate feast fern file film fine fire firm fish flame flap flat flea fleet flesh flight flow foam fold font food foot force forest form free frog frost game gate gear ghost glass glow goat goal golf grain grand grass grave green grid grin grip grow half hand hare harm harp hart hash hate hawk head heal heap hear heat heel helm help herd hide high hint hire hive hole home hood hook hoop hope horn host hour inch iron isle item jade jag jazz jean joke jump junk keen keep kelp kept kick kiln kind king kiss kilt kite kiwi knee knit knot lake lamb lamp land lane lank last late lava lawn lead leaf lean leap leek lens lent liar life lift lime line link lion list live load loaf loan lobe lock loft lone long look loom loop lord lore lose loss lost loud love luck lure lush mace made mage mail main make male mall malt mane mare mark mars mart mash mask mast mate math maze meal mean meat meet melt mend mesh mile milk mill mime mind mine mint mire mist mite moat mole mood moon more morn moss most mote move mule muse nail name near neat neck need nest new next nice nine node none noon nose note oath oboe omen omit once only onto open oral oven oval pace pack page paid pail pain pair pale palm pane pang pant pare park part pass past path peak pear peat peel peep peer pelt pent pest pick pier pike pile pill pine pink pint pipe plan plat play plea plod plot plum plus poem poet poke pole polo pomp pond pony pool poor pope pore pork port pose post pout prey prop prow puck pull pulp puma pump punt puny pure push putt quad quit quiz race rack raft rage raid rail rain rake ramp rang rank rant rare rash rate rave rays read real ream reap reed reef reel rein rent rest rice rich ride rift rime ring riot ripe rise risk rite rive road roam roar robe rock rode role roll romp roof rook room root rope rose rosy rote rout rove ruby ruin rule rune rung runt rush rust sack safe sage sail sake sale salt same sand sane sang sank sash save seal seam sear seat seed seek seem seep seen self sell send sent shed shin ship shop shot show shut sick side sift sigh sign silk sill silo silt sing sink sire site size skid skim skin skip slab slag slam slap sled slew slid slim slip slit slob slot slow slug slum smug snap snip snow soak soar sock soda sofa soft soil sold sole solo some song soon soot sore sort soul sour sown span spar spat spat spin spit spot star stay stem step stew stir stop stow stub stud stun such suit sung sunk surf swan swap swat sway swim swum taco tail take tale talk tall tame tamp tang tank tape tare tarn tarp tart task taut taxi teak teal team tear teem tell tend tent term tern test text than that thaw them then they thin this tick tide tidy tied tier tile till tilt time tine tint tire toad toil told toll tomb tome tone tong took tool toot tore torn tort toss tote tour tout town trap tray tree trek trim trio trip trod trot true tube tuck tuft tugs tune turf turn tusk twin type vain vale vamp vane vary vase vast veal veil vein vent verb very vest veto vial vibe vice view vine visa void vole volt vote wade waft wage wail wait wake walk wall wand wane want ward ware warm warn warp wart wary wash wasp wave waxy ways weak weal wean wear weed week weep weld well went were west what when whey whim whip whom wick wide wife wild will wilt wily wind wine wing wink wipe wire wise wish wisp wit wolf womb wood woof wool word wore work worm worn wove wrap wren writ yard yarn yawn year yell yelp yeti yoke yolk yore zeal zero zest zinc zone zoom',
  is:'afi api bak bakk barri bekkur berg best beygja bíll bita biti blað blá blóm blómur ból bólga borð bora brauð breið breitt brú búð búi byggja dal dagur detta deig deila dós dreki dúkur dýr egg eik eldur elda elta enda engi eyja fara farði fart fela ferja finna fiskur fita fjara fjall fjól flaka flaska flaut flauta flís fljóta fljúga flóð flug folk fólk fold form foss föt fótur fræ fræða frú fúll fær færa færi fægja fætur gæsa gæs garður gangur gata geit geta gilt glas gluggi glóð glóði glær gólfi gólf gras grá grátt greina grein grunnur guð gulur gull gult haf hagi haka hali hamar handa handur hár has hafið haus haust hæla hæl hætta heiður heili heima heimur hella hellir henda hest hestur hey heyra hjóla hjól hlaupa hlaða hleypa hlið hlíð hóll hopp hoppa horn hrafn hraun hreyfa hrís hrísla hringur hrós hrósa hrútur hræra húð hús húfa hundur hvalur hvolpur hver hvítur ís ása ísa jól jurt jökull kaka kakó kál kalda kaldur kappi karfa karmur kast kasta kaff kaffi kelda kempa kerra kind kúla kúka kúkur kúl kuldi kveikja kvísl kýr lag lago lágur lamb landi land laug lauf lax laxa leið leifa leika leikur leira lesa leysa lita litur líða lífi líf lík lím líma lín lína líta ljós ljóma lok loka losa lota lóð logi lungun lúða lúra lýsi læk lækur læra læri lærur læsa læs lög lögg lömb mal malur mappa mar mars mat matur mál mála málið mána meira mela melur mennt merki meta miðja mikið mild milli mislita mjólk mjúkur mold mosi móar múr músa mús mýri mæla mæta mörk mörg nagli nagla nafn nafni nakin nef nemi net nesti níu notur nýr nál núna næma nögl ofan ofn olía orð orði ormur ost ostur óður ófa ól óma óður opna pallur par perla perur peli peli pera persa pils píl pína pípa póstur púsl pússa pyttur pæla rabba radíó rafa raf raki rani rata ræða reið reiði reka rekur reykur reyna rif rifrildi rigna rigning rís rísa rífa rjúfa rjúpa rófa róla rómur rós rósa ruddi rulla rúlla rúm rúmar rúta ryð ryk rækt ræsa ræmur rætur rótt rök rönd saf safi saga sala salur sam sandur sannur sat sæla sæti sætt sær sál sár seddi seyði sigla sigri sigri sölt seltu sel selur senda sekk sekkur senn senn sitja situr síð síðla silfur sími síma sín sínu skafa skakki skakkur skála skál skálm skápur skápar skar skara skarð skata skjálfa skel skelfa skera skífa skína skil skóli skóla skot skota skrá skrifa skríða skrið skrúfa skrúfan skúffu skupla skyggni ský skýli skýra skæri skömm sköp slá slakur slaka sleip sleppa slökkva smala smá smár smíða smíði snakk snara snið snjór snjóa snúa snæri sofna sofa sóa sól sóli sopa sopi sorp spá spaði sparkar spretta spýtur spýta staða staf stafur stakk stakur stál stall standur stara starf stela stemma stefna stíga stígur stíll stjörnur stjarna stóll stóla stofa storka stormur strá strákur strik stuka stútur stykki styrkur stýr stýra stæra stærri sumar sund supa súpa suða sulta svefn sveigja svella sverð svif svín sýra sykur sýn sýna sæla sæmi söngur söng svar svara tak taka takki tala tal talur talaði tami tamur tangi tappi tarfa tár tefla teikna teina teinn telja tengja teppi tær tími til tína tíska tjörn trana traust tré trema trefja trefill treysta trufla tröll trúa tunga tungl turta turn túpa tún tvær tylla tóm tómur tón tónn tóna týna tönn ung unga ungi ungar upp vagn vaka vali valur vals vana vani vanta vara vara varða vargur vas vasi vatn vatni vá vega vegur veiða veita vekja vekur velja velta vera verð verka verk verkur verpa vesen vestur via við viður vik vika vilja villa vill villt vindur vinna vinur vín vík vísa víta vítt vél vélar voga vog vök vökva vor vorið vört væla vænta vættur yfir ylur ylja ylli yndis ýla ýsa ýta æfa æfi ær æra æs æsa æska ætt ætti ótti önd öng ögn ösp öxl',
};
export function letterBox(day,locale) {
  const solution=byDay(boxes[locale],day).split(' ');
  const chars=[...new Set(solution.join(''))];
  const graph=Object.fromEntries(chars.map(c=>[c,new Set()]));
  for(const word of solution)for(let i=1;i<word.length;i++)if(word[i]!==word[i-1]){
    graph[word[i]].add(word[i-1]);graph[word[i-1]].add(word[i]);
  }
  const side=[[],[],[],[]], sideOf={};
  const next=dailyRandom(day,'fifty-box:'+locale);
  for(const c of shuffled(chars,next).sort((a,b)=>graph[b].size-graph[a].size)){
    const best=[0,1,2,3].sort((a,b)=>side[a].length-side[b].length).find(i=>!side[i].includes(c)&&![...graph[c]].some(n=>sideOf[n]===i));
    sideOf[c]=best;
    side[best].push(c);
  }
  return {solution,side,sideOf,words:new Set([...solution,...extras[locale].split(' ')])};
}
export function validBoxWord(word,chain,puzzle) {
  if (chain.length&&chain.at(-1).at(-1)!==word[0]) return 'start';
  if ([...word].some(letter=>!Object.hasOwn(puzzle.sideOf,letter))) return 'letter';
  if ([...word].some((letter,i)=>i&&puzzle.sideOf[letter]===puzzle.sideOf[word[i-1]])) return 'side';
  if (word.length<3||!puzzle.words.has(word)) return 'word';
  if (chain.includes(word)) return 'duplicate';
  return '';
}
