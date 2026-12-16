const en='ape ant amber anchor acorn alley apron apple arrow atlas badge bamboo banana basket bench blade blizzard blossom bolt bound branch brick brush bucket butter cabin cactus canyon castle cedar chalk cherry chest chimney circle claw clay cloak cloud coral cotton crane creek crown daisy dawn deer delta diamond dinner dragon dream drift dune eagle ember fern field finch flame flint flood flower foam fog forest fox frog frost garden garnet gate glacier glass globe grape gravel grove harbor hare hazel hedge heron hill horn horse ice ink island ivy jade jasmine king kite kiwi lake lantern lark leaf lemon lily lime linen lion lizard lock maple marble marsh meadow melon mist mole moon moss moth mountain mouse navy night oak ocean olive onyx orange orchid otter owl palm paper peach pearl pebble penguin pepper petal pine plum pond poppy quartz rabbit rain raven reef ridge river road robin rose ruby sail salt sand seed shale shell shore silver sky slate snow soil sparrow spruce star stone storm straw summit sun swan thorn tiger timber toad torch tower trail trout tulip vale valley vine violet walnut wave wheat willow wind wolf wood wren'.split(' ');
const isWords='akur api aska álfur ár ást átta askja baun barn bað bekkur berg birki bjalla björn blað blóm borð bátur brú brúsi búr býfluga dós dreki dropi dúkur dúfa eik egg eldur epli eyja eyra engi fáni faðmur fíll fiskur fjall fjara fjós fjöður fjör folald foss fótur fræ fugl gaman garður gata geit gjá glas gler glóð gluggi gras grein grjót grýla gull háls hamar haf hattur heiði hjól hjörð hlið hlíð holt hrafn hundur hús hvalur ís jakki jörð kaka karfa kartafla kisa klettur klukka kné kol korn kross kúla kuldi kútur köttur lauf lax leir lækur ljós lykill logi lón lundi lund mosi múr mús mylja myrkur máni mjólk nebb nes nótt oddur ofn ostur pakki pera pollur poki púði púki rani refur reipi reykur rigning rós sandur selur silfur sjór skál skarð ský skógur skóli skór skúff­a slæða snjór sól spegill stafur steinn stóll strá sulta sund svar sverð teppi tindur tjörn tómatur tré tröll tún turn ugl­a ull undur vagn vatn vegur veiði vindur vín viti vog vor þak þangi þoka þröstur þurrkur æði ögn önd ör'.replaceAll('­','').split(' ');
const odd={
 en:[
  ['Bird','owl robin heron swan','otter frog fox hare'],
  ['Tree','oak pine ash maple','moss ivy fern tulip'],
  ['Gem','ruby garnet emerald sapphire','steel wood clay paper'],
  ['Fruit','orange lemon peach plum','turnip onion carrot radish'],
  ['Kitchen utensil','spoon fork knife whisk','shovel hammer rake chisel'],
  ['Body of water','pond lake ocean sea','island peninsula cape hill'],
  ['Month','April June March January','Monday Friday Tuesday Sunday'],
  ['String instrument','violin harp guitar cello','flute oboe trumpet tuba'],
  ['Metal','copper iron gold tin','wood glass rubber brick'],
  ['Mammal','weasel wolf zebra seal','lizard cobra frog trout'],
  ['Cloud type','stratus cirrus cumulus nimbus','fog sleet frost hail'],
  ['Planets','Mercury Saturn Jupiter Neptune','Europa Titan Io Phobos'],
 ],
 is:[
  ['Fugl','ugla hrafn lundi þröstur','selur köttur mús hundur'],
  ['Tré','eik birki ösp greni','mosi grjót gras sandur'],
  ['Málmur','gull silfur kopar járn','pappír gler viður leir'],
  ['Ávöxtur','appelsína epli pera plóma','rófa laukur gulrót kartafla'],
  ['Hnífapör','skeið gaffall hnífur','skál bolli glas diskur'],
  ['Vatn','tjörn vatn sjór haf','eyja nes klettur fjall'],
  ['Mánuður','janúar mars júní apríl','mánudagur föstudagur sunnudagur laugardagur'],
  ['Strengjahljóðfæri','fiðla harpa gítar selló','flauta túba trompet óbó'],
  ['Spendýr','hvalur selur refur köttur','lax froskur ugla hrafn'],
  ['Fiskur','lax þorskur ýsa hákarl','hvalur selur ísbjörn höfrungur'],
  ['Hnöttur á braut um sólina','Merkúríus Jörðin Satúrnus Neptúnus','tunglið Evrópa Títan Íó'],
  ['Líkamshluti','hné hönd fingur olnbogi','spegill skeið glas stóll'],
 ]
};
const compound={
 en:[
  ['___light · ___flower','sun','door rain desk'],['___house · ___bath','bird','street cat snow'],
  ['___fall · ___flake','snow','sand wind water'],['___case · ___shelf','book','toy hat floor'],
  ['___brush · ___ache','tooth','cloth shoe bike'],['___house · ___fly','fire','ice fly boat'],
  ['___line · ___ache','head','leg chair wheel'],['___cake · ___handle','pan','cloud lamp pear'],
  ['___bell · ___way','door','road cloud bell'],['___rise · ___light','moon','hand street leaf'],
  ['___coat · ___bow','rain','snow hand paper'],['___stone · ___light','lime','cloud shirt desk']
 ],
 is:[
  ['___hjól · ___hestur','reið','mála sleða poka'],
  ['___skór · ___bolti','fót','hús járn glas'],
  ['___glas · ___fall','vatns','viðar bóka mánans'],
  ['___hilla · ___búð','bóka','brauð snjó mola'],
  ['___þak · ___dyr','hús','skálar flösku vega'],
  ['___dagur · ___veisla','afmælis','mána íss poka'],
  ['___bolti · ___taska','hand','tungl hús steypu'],
  ['___kúla · ___karl','snjó','tré gler silfur'],
  ['___teppi · ___klukka','gólf','ský fugla gler'],
  ['___ljós · ___gleraugu','sól','snjó bæjar nætur'],
  ['___maður · ___skip','her','síma fót hand'],
  ['___poki · ___herbergi','svefn','fugla glóðar laxa'],
 ]
};
const extraCompounds={
 en:`steam boat engine|rain silk yard
tea pot spoon|rain chalk boat
camp fire site|neck gold pink
sea shell horse|tent lime cup
black board bird|card lamp doll
blue berry print|bean book clay
green house belt|coat pencil pea
gold fish smith|iron quick sweet
star fish light|pond bowl motor
honey bee moon|pink tin lake
butter fly milk|shelf sweet clay
wind mill shield|milk chalk gold
water fall proof|button lemon desk
ice berg box|clock silver brick
horse shoe fly|peach river room
dragon fly fruit|chair card side
pine cone apple|pumpkin feather lock
straw berry hat|tape chair peach
air port plane|chalk horn plant
ship wreck yard|rose flame moth
light house bulb|pencil plate tent
table cloth top|pine brush bell
key board hole|shore rose green
lawn mower chair|moth chain spoon
mail box man|cotton knife pipe
news paper room|rocket bowl stone
note book pad|shirt shorts sand
ear ring drum|phone chalk clay
hand bag shake|wave wool lead
cow boy bell|tin tree bell
farm house land|tea chalk blue
fish bowl hook|rope cloth nail
basket ball maker|dress fork tree
foot ball print|bread sheep window
door mat knob|sun floor pipe
school bag yard|bread pea iron
flower bed pot|elephant bike cloud
sand box castle|mail iron bee`,
 is:`sjó maður fugl|hesta húsa gler
flug vél völlur|gler brauð skipa
sjón varp auki|borð gata stein
út varp hurð|skó sól hús
bíl lykill belti|glasið járn bolla
hjól dekk stóll|steins rúm bolla
skóla taska stofa|fjalls glers korns
leik hús völlur|brauð vötn skil
sund laug bolur|músar poka skápa
gler augu krukka|skálar gúmmí gat
garð slanga stóll|mána gler hliðar
fjall ganga toppur|stól húsa tafla
fjöru borð ferð|síma reið glas
fjár hús hirðir|dúka stiga tóma
hesta hús kerra|korn ljósa tóma
dýra garður læknir|auga bolla poka
fugla söngur fræ|glasa hlaupa bolta
kattar matur sandur|poka hesta bolla
hunda ól matur|kanna skála stiga
ís skápur björn|bíla bóka sófa
mjólkur glas kýr|poka hjóla hesta
kaffi bolli vél|stóla fugla hesta
te kanna poki|járn bíl stól
brauð rist hnífur|múr gata skúffa
smjör hnífur líki|snjó bíla kennslu
osta bakki búð|síma fugla snjó
kletta belti veggur|bolla laufa salt
lita bók blýantur|skápa kinnar grá
pappírs poki flugvél|kaffi gólf bíla
skrif borð stofa|teppi trjá snjó
vinnu staður dagur|borði bolla lýsa
sófa borð púði|bréfa skíða þoka
veg skilti kantur|bóta sól blóm
ljós pera mynd|hús spegla reið
stjörnu kort fræði|brauð múr sóló
staf róf setning|stíga borða síma
tölvu mús leikur|glas nætur ost
járn braut smiður|bolla trjá snjó`,
};

export function compoundQuestions(day,is,deckRandom,optionRandom,shuffle){
  const lang=is?'is':'en';
  const added=extraCompounds[lang].split('\n').map(row=>{
    const [clue,choices]=row.split('|'), [answer,a,b]=clue.split(' ');
    return ['___'+a+' · ___'+b,answer,choices];
  });
  const shuffled=shuffle(added,deckRandom);
  const debut=shuffled.splice(0,5);
  const deck=[...debut,...shuffle([...compound[lang],...shuffled],deckRandom)];
  const dayIndex=(Date.parse(day+'T00:00:00Z')-Date.UTC(2026,11,17))/86400000;
  return Array.from({length:5},(_,i)=>{
    const [prompt,answer,choices]=deck[(dayIndex*5+i)%deck.length];
    const options=shuffle([answer,...choices.split(' ')],optionRandom);
    return {prompt,answer,options,correct:options.indexOf(answer)};
  });
}

export function wordQuestion(id,r,is,shuffle){
  const pick=xs=>xs[r(0,xs.length-1)];
  const words=[...new Set(is?isWords:en)];
  const chars=s=>Array.from(s);
  const v=is?'aáeéiíoóuúyýæö':'aeiou';
  const len=w=>chars(w).length;
  const vowels=w=>chars(w).filter(c=>v.includes(c)).length;
  const ends=w=>w[0].toUpperCase()+' … '+w.at(-1).toUpperCase();
  if(id==='odd-word'){
    const [clue,yes,no]=pick(odd[is?'is':'en']);
    return {prompt:clue,answer:pick(no.split(' ')),choices:shuffle(yes.split(' '),r).slice(0,3)};
  }
  if(id==='compound'){
    const [prompt,answer,opts]=pick(compound[is?'is':'en']);
    return {prompt,answer,choices:opts.split(' ')};
  }
  if(id==='shared-letter'){
    for(let i=0;i<30;i++){
      const answer=pick(chars(is?'arsteflgúí':'aeoitrns'));
      const used=shuffle(words.filter(w=>w.includes(answer)),r).slice(0,3);
      if(used.length===3&&chars(used[0]).filter(x=>x!==answer&&used.every(w=>w.includes(x))).length===0) {
        const others=[...new Set(chars(used.join('')))].filter(x=>x!==answer);
        return {prompt:used.join(' · '),answer:answer.toUpperCase(),choices:shuffle(others,r).slice(0,3).map(x=>x.toUpperCase())};
      }
    }
    return is?{prompt:'lampi · hattur · askja',answer:'A',choices:['H','T','L']}:{prompt:'lamp · sail · cat',answer:'A',choices:['L','S','Y']};
  }
  const answer=pick(words.filter(w=>len(w)>=4&&len(w)<=7));
  if(id==='mirror-word'){
    return {prompt:chars(answer).reverse().join('').toUpperCase(),answer,choices:shuffle(words.filter(w=>w!==answer&&len(w)===len(answer)),r).slice(0,3)};
  }
  if(id==='word-trail'){
    const letters=chars(answer), order=shuffle(letters.map((_,i)=>i),r);
    return {prompt:order.map(i=>letters[i].toUpperCase()+'₍'+String(i+1)+'₎').join(' '),answer,choices:shuffle(words.filter(w=>w!==answer&&len(w)===len(answer)),r).slice(0,3)};
  }
  const metric=id==='word-count'?len:id==='vowel-count'?vowels:ends;
  const matching=metric(answer);
  return {prompt:String(matching),answer,choices:shuffle(words.filter(w=>metric(w)!==matching),r).slice(0,3),
    note:id==='vowel-count'?(is?'Sérhljóð: '+v.split('').join(', '):'Vowels: a, e, i, o, u (not y).'):undefined};
}

