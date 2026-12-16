const rows = [
  [
    "market-rush",
    "Market Rush",
    "Kauphöllin",
    "kauphollin",
    "other",
    "Start with $1,000 in fake cash, trade fictional shares, and finish with the highest return you can in five minutes.",
    "Byrjaðu með 1.000 dollara í leikpeningum. Kauptu og seldu í fimm mínútur og reyndu að enda með sem mest."
  ],
  [
    "laser-lab",
    "Laser Lab",
    "Leysigeislinn",
    "leysigeislinn",
    "logic",
    "Turn the mirrors so the beam passes through every crystal and reaches the receiver.",
    "Snúðu speglunum svo geislinn fari í gegnum alla kristallana og nái í móttakarann."
  ],
  [
    "rare-answers",
    "Skrillion",
    "Skrillion",
    "sjaldgaef-svor",
    "quiz",
    "Seven timed trivia prompts. The less obvious your answer, the deeper you dive.",
    "Sjö spurningar á tíma. Því óvenjulegra sem svarið er, því dýpra kemstu.",
    "Name one thing that fits each prompt. You get a moment to read, then 25 seconds to answer. Keep guessing if an answer isn’t on the list. Unusual answers earn up to 100 points each. Try Unlimited for a fresh dive at any time.",
    "Nefndu eitt sem passar við hverja spurningu. Þú færð smástund til að lesa og svo 25 sekúndur til að svara. Ef svarið er ekki á listanum máttu reyna aftur. Óvenjuleg svör gefa allt að 100 stig. Í endalausu spili geturðu alltaf byrjað nýja köfun."
  ],
  [
    "water-lab",
    "Water Lab",
    "Vatnskönnurnar",
    "vatnsglosin",
    "logic",
    "Pour between different-sized jugs to measure the exact amount.",
    "Helltu á milli kanna til að mæla nákvæmlega rétt magn."
  ],
  [
    "robot-program",
    "Robot Program",
    "Vélmennið",
    "velmennid-dagsins",
    "logic",
    "Write a short program that guides the robot past each beacon to the exit.",
    "Skrifaðu stutt forrit sem leiðir vélmennið fram hjá öllum vitunum að útganginum."
  ],
  [
    "lock-and-key",
    "Lock and Key",
    "Lyklar og lásar",
    "lyklar-og-lasar",
    "logic",
    "Collect the keys, unlock their doors, and find the exit.",
    "Sæktu lyklana, opnaðu lásana og finndu útganginn."
  ],
  [
    "shape-fit",
    "Shape Fit",
    "Formapúsl",
    "formapusl-dagsins",
    "logic",
    "Rotate and fit all the pieces into one outline without overlap.",
    "Snúðu kubbunum og fylltu formið án þess að kubbarnir skarist."
  ],
  [
    "thermometers",
    "Thermometers",
    "Hitamælarnir",
    "hitamaelarnir",
    "logic",
    "Fill each thermometer from its bulb and match the row and column clues.",
    "Fylltu hitamælana frá botninum svo tölurnar við raðir og dálka gangi upp."
  ],
  [
    "train-sort",
    "Train Yard",
    "Lestarstöðin",
    "lestarstodin-dagsins",
    "logic",
    "Shunt the wagons between three tracks to assemble the train in the right order.",
    "Færðu vagnana milli brauta og settu lestina saman í réttri röð."
  ],
  [
    "food-atlas",
    "Food Atlas",
    "Matur á kortinu",
    "matur-a-kortinu",
    "quiz",
    "Guess the dish from what's on the plate.",
    "Finndu réttinn út frá hráefnunum."
  ],
  [
    "wild-talents",
    "Wild Talents",
    "Undraskepnur",
    "undraskepnur",
    "quiz",
    "Match unlikely abilities to real animals.",
    "Finndu dýrið sem býr yfir óvenjulegum hæfileika."
  ],
  [
    "iceland-uncovered",
    "Iceland Uncovered",
    "Ísland á ný",
    "island-a-nornu",
    "quiz",
    "Guess Icelandic places from local clues.",
    "Finndu íslenska staði með hjálp vísbendinga."
  ],
  [
    "game-worlds",
    "Game Worlds",
    "Leikjaheimar",
    "leikjaheimar",
    "quiz",
    "Name the game from its world, rules, and characters.",
    "Giskaðu á tölvuleik út frá heimi hans og persónum."
  ],
  [
    "space-files",
    "Space Files",
    "Geimgátur",
    "geimgatur",
    "quiz",
    "Identify strange worlds and objects in space.",
    "Finndu óvenjulega hnetti og fyrirbæri í geimnum."
  ],
  [
    "invention-desk",
    "Invention Desk",
    "Uppfinningagátur",
    "uppfinningagatur",
    "quiz",
    "Identify inventions from their surprising beginnings.",
    "Finndu uppfinninguna út frá sögu hennar."
  ],
  [
    "soundcheck",
    "Soundcheck",
    "Hljóðprófun",
    "hlodprofun",
    "quiz",
    "Identify an instrument from how it's played.",
    "Finndu hljóðfærið út frá því hvernig er spilað á það."
  ],
  [
    "fact-or-fox",
    "Fact or Fiction",
    "Satt eða logið",
    "satt-eda-logid",
    "quiz",
    "Spot the bluff in a round of strange science claims.",
    "Finndu ósönnu fullyrðinguna."
  ],
  [
    "password-puzzle",
    "Password Puzzle",
    "Lykilorð dagsins",
    "lykilord-dagsins",
    "words",
    "Make up a password that still works when the next rule appears.",
    "Búðu til lykilorð sem stenst reglurnar, jafnvel þegar þeim fjölgar.",
    "Use a made-up password, not a real one. As new rules appear, edit your entry so it still satisfies the earlier rules.",
    "Notaðu tilbúið lykilorð, ekki þitt eigið. Lagaðu það að nýjum reglum án þess að brjóta þær fyrri."
  ],
  [
    "hidden-fleet",
    "Hidden Fleet",
    "Faldi flotinn",
    "faldi-flotinn",
    "logic",
    "Use the sonar clues to locate five ships without wasting shots.",
    "Notaðu sónarinn til að finna fimm skip án þess að sóa skotum."
  ],
  [
    "black-box",
    "Black Box",
    "Svarti kassinn",
    "svarti-kassinn",
    "logic",
    "Fire beams into the box and deduce where the hidden atoms are.",
    "Sendu geisla inn í kassann og finndu földu frumeindirnar."
  ],
  [
    "ink-battle",
    "Ink Battle",
    "Blekbardagi",
    "blekbardagi",
    "other",
    "Paint two teams and watch them clash, or take on today’s challenge.",
    "Teiknaðu tvö lið og sjáðu hvort vinnur, eða prófaðu þraut dagsins.",
    "Draw units and watch them fight as you paint. In the daily challenge, everyone faces the same blue team with 30 ink. In Sandbox, paint either team with no limit.",
    "Liðin byrja að berjast um leið og þú teiknar. Í þraut dagsins fá allir sama bláa liðið á móti sér og 30 blek. Í frjálsum leik teiknarðu bæði liðin án takmarkana."
  ],
  [
    "corner-tactics",
    "Reversi Tactics",
    "Hornabarátta",
    "hornabaratta",
    "logic",
    "Find the move that gives Black the best guaranteed score.",
    "Finndu leikinn sem tryggir svörtum bestu stöðuna."
  ],
  [
    "last-edge",
    "Last Edge",
    "Síðasta strikið",
    "sidasta-strikid",
    "logic",
    "Close boxes to earn extra turns. Finish with more boxes than the rival.",
    "Lokaðu kössum til að eiga aftur leik. Vinnðu fleiri kassa en mótherjinn."
  ],
  [
    "parcel-run",
    "Parcel Run",
    "Póstferðin",
    "postferdin",
    "logic",
    "Pick up and deliver parcels before your bike runs out of moves.",
    "Sæktu pakkana og skilaðu þeim áður en skrefin klárast."
  ],
  [
    "odd-word",
    "Odd Word Out",
    "Orðið sem passar ekki",
    "ordid-sem-passar-ekki",
    "words",
    "Pick the only word that does not fit the clue.",
    "Veldu eina orðið sem passar ekki við vísbendinguna."
  ],
  [
    "shared-letter",
    "Shared Letter",
    "Sameiginlegi stafurinn",
    "sameiginlegi-stafurinn",
    "words",
    "Find the one letter common to every word.",
    "Finndu eina stafinn sem kemur fyrir í öllum orðunum."
  ],
  [
    "compound",
    "Compound Words",
    "Samsett orð",
    "samsett-ord",
    "words",
    "Pick the part that completes both words.",
    "Veldu hlutann sem passar í bæði orðin."
  ],
  [
    "word-trail",
    "Word Trail",
    "Stafaslóð",
    "stafaslod",
    "words",
    "Follow the numbered positions to read the hidden word.",
    "Fylgdu tölunum til að lesa falda orðið."
  ],
  [
    "mirror-grid",
    "Mirror Grid",
    "Speglamyndin",
    "speglamyndin",
    "logic",
    "Mark the squares to make the right half a mirror image.",
    "Merktu reitina svo hægri helmingurinn verði spegilmynd."
  ],
  [
    "perimeter",
    "Garden Fence",
    "Garðgirðingin",
    "jadarinn",
    "logic",
    "Use the shortest fence to put every flower in one connected garden.",
    "Girðingin á að vera sem styst og öll blómin í einum samhangandi garði."
  ],
  [
    "checker-fix",
    "Mosaic Lock",
    "Mósaíklásinn",
    "kaflotta-bordid",
    "logic",
    "Fill the mosaic without repeating a symbol in any row or column.",
    "Fylltu mósaíkið án þess að endurtaka tákn í röð eða dálki."
  ],
  [
    "pixel-diff",
    "Switchboard",
    "Rofaborðið",
    "oliku-reitirnir",
    "logic",
    "Match the lights with as few row and column switches as possible.",
    "Láttu ljósin passa við mynstrið með sem fæstum rofum."
  ],
  [
    "prime-sieve",
    "Prime Ring",
    "Frumtöluhringurinn",
    "frumtolurnar",
    "logic",
    "Make a ring where every neighboring pair adds up to a prime.",
    "Raðaðu tölunum í hring svo summa allra samliggjandi para sé frumtala."
  ],
  [
    "factor-map",
    "Product Hunt",
    "Margfeldið",
    "deilarnir",
    "numbers",
    "Find the three tiles that multiply to the target.",
    "Finndu þrjá reiti sem gefa marktöluna þegar þeir eru margfaldaðir."
  ],
  [
    "intersection",
    "Relay Network",
    "Sendistöðvarnar",
    "snidmengid",
    "logic",
    "Place two relays so every outpost is within signal range.",
    "Veldu tvö stöðvarstæði svo öll húsin nái sambandi."
  ],
  [
    "signal-range",
    "Signal Range",
    "Drægnin",
    "draegnin",
    "logic",
    "Mark exactly the squares at the given walking distance from the antenna.",
    "Merktu alla reiti í réttum skrefafjölda frá loftnetinu."
  ],
  [
    "knight-route",
    "Knight Route",
    "Leið riddarans",
    "leid-riddarans",
    "logic",
    "Reach the flag in the shown number of knight moves.",
    "Komdu riddaranum að fánanum í uppgefnum fjölda leikja."
  ],
  [
    "rook-route",
    "Rook Route",
    "Leið hróksins",
    "leid-hroksins",
    "logic",
    "Slide like a rook to reach the flag without crossing blocks.",
    "Renndu hróknum að fánanum án þess að fara yfir hindranir."
  ],
  [
    "bishop-route",
    "Bishop Route",
    "Leið biskupsins",
    "leid-biskupsins",
    "logic",
    "Slide diagonally to reach the flag without crossing blocks.",
    "Renndu biskupnum á ská að fánanum án þess að fara yfir hindranir."
  ],
  [
    "ice-slide",
    "Ice Slide",
    "Hálkan",
    "halkan",
    "logic",
    "Slide until a wall stops you. Land on the flag.",
    "Renndu þér þangað til veggur stoppar þig. Lentu á fánanum."
  ],
  [
    "arrow-trail",
    "Arrow Trail",
    "Örvaslóð",
    "orvaslod",
    "logic",
    "Follow one of the directions printed on your current square.",
    "Farðu í eina af áttunum sem örvarnar á reitnum þínum benda í."
  ],
  [
    "color-hop",
    "Color Hop",
    "Litahopp",
    "litahopp",
    "logic",
    "Step onto a neighboring tile of the next color: blue, yellow, purple, then repeat.",
    "Stígðu á næsta lit: blátt, gult, fjólublátt og svo aftur frá byrjun."
  ],
  [
    "portal-route",
    "Portal Route",
    "Gáttirnar",
    "gattirnar",
    "logic",
    "Step onto a letter to emerge from the other copy of that letter.",
    "Stígðu á bókstaf til að koma út á hinum reitnum með sama staf."
  ],
  [
    "ridge-walk",
    "Ridge Walk",
    "Fjallgangan",
    "fjallgangan",
    "logic",
    "Walk to the flag. Each step can change height by at most one.",
    "Gakktu að fánanum. Í hverju skrefi má hæðin breytast um mest einn."
  ],
  [
    "turn-test",
    "Turn Test",
    "Snúðu forminu",
    "snudu-forminu",
    "logic",
    "Turn an oddly shaped piece as directed, then pick what it looks like.",
    "Snúðu forminu eins og stendur og veldu réttu myndina."
  ],
  [
    "mirror-test",
    "Reflection",
    "Spegilprófið",
    "spegilprofid",
    "logic",
    "Find the reflection across the indicated line, not a rotation.",
    "Veldu spegilmyndina um línuna sem er gefin upp."
  ],
  [
    "pattern-missing",
    "Missing Pattern",
    "Formið sem vantar",
    "formid-sem-vantar",
    "logic",
    "Fill a gap in a repeating strip of shapes.",
    "Finndu formið sem vantar í endurtekið mynstur."
  ],
  [
    "symbol-sum",
    "Symbol Sum",
    "Táknareikningur",
    "taknareikningur",
    "numbers",
    "Use three clues to work out what each symbol is worth.",
    "Finndu gildi táknanna út frá þremur vísbendingum."
  ]
];
export const hundredDailies = rows.map(([id,en,is,slug,category,enDesc,isDesc,enRule,isRule]) => ({
  id, name:{en:'Daily '+en,is}, routes:{en:'/daily-'+id+'/',is:'/'+slug+'/'}, category,
  description:{en:enDesc,is:isDesc},
  rules:{en:enRule??(category==='words'?'The English and Icelandic puzzles can differ. Each language keeps its own progress.':enDesc),is:isRule??(category==='words'?'Þrautirnar á íslensku og ensku geta verið ólíkar. Staðan geymist sérstaklega fyrir hvort tungumál.':isDesc)}
}));
export const hundredWordIds = hundredDailies.filter(game=>game.category==='words').map(game=>game.id);
