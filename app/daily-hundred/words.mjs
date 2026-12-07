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

