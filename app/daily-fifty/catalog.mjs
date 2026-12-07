import {hundredDailies,hundredWordIds} from '../daily-hundred/catalog.mjs';

export const newDailies = [
  {
    "pack": "quick",
    "id": "pipes",
    "routes": {
      "is": "/pipur-dagsins/",
      "en": "/daily-pipes/"
    },
    "name": {
      "is": "Pípur dagsins",
      "en": "Daily Pipes"
    },
    "description": {
      "is": "Snúðu pípunum þar til þær tengjast allar.",
      "en": "Rotate the pipes until they form one connected network."
    },
    "rules": {
      "is": "Ýttu á reit til að snúa pípunni. Tengdu allar pípurnar við vatnsbólið í miðjunni án þess að skilja eftir opinn enda.",
      "en": "Tap a tile to rotate it. Connect every pipe to the fixed water source in the middle and leave no open ends."
    },
    "category": "logic"
  },
  {
    "pack": "quick",
    "id": "sokoban",
    "routes": {
      "is": "/kassathraut-dagsins/",
      "en": "/daily-sokoban/"
    },
    "name": {
      "is": "Kassaþraut dagsins",
      "en": "Daily Sokoban"
    },
    "description": {
      "is": "Ýttu kössunum á merkta reiti.",
      "en": "Push every crate onto a goal."
    },
    "rules": {
      "is": "Færðu þig með örvatökkunum eða tökkunum á skjánum. Þú getur ýtt einum kassa í einu en ekki togað í þá.",
      "en": "Use the arrow keys or the on-screen arrows. You can push one crate at a time but can’t pull it."
    },
    "category": "logic"
  },
  {
    "pack": "quick",
    "id": "tangram",
    "routes": {
      "is": "/tangram-dagsins/",
      "en": "/daily-tangram/"
    },
    "name": {
      "is": "Tangram dagsins",
      "en": "Daily Tangram"
    },
    "description": {
      "is": "Fylltu út í útlínurnar með formunum.",
      "en": "Fit the pieces into the silhouette."
    },
    "rules": {
      "is": "Veldu form og snúðu því ef þarf. Formin mega hvorki skarast né fara út fyrir útlínurnar.",
      "en": "Choose a piece and rotate it if needed. Pieces can’t overlap or go outside the silhouette."
    },
    "category": "logic"
  },
  {
    "pack": "quick",
    "id": "wordsearch",
    "routes": {
      "is": "/ordaleit-dagsins/",
      "en": "/daily-word-search/"
    },
    "name": {
      "is": "Orðaleit dagsins",
      "en": "Daily Word Search"
    },
    "description": {
      "is": "Finndu falin orð í stafareitnum.",
      "en": "Find the words hidden in the grid."
    },
    "rules": {
      "is": "Ýttu á fyrsta og síðasta staf orðs. Orðin geta legið lárétt, lóðrétt eða á ská.",
      "en": "Tap the first and last letter of a word. Words can run across, down, or diagonally."
    },
    "category": "words"
  },
  {
    "pack": "quick",
    "id": "flags",
    "routes": {
      "is": "/fanar-dagsins/",
      "en": "/daily-flag-quiz/"
    },
    "name": {
      "is": "Fánar dagsins",
      "en": "Daily Flag Quiz"
    },
    "description": {
      "is": "Hvaða lönd eiga fánana?",
      "en": "Match the flags to their countries."
    },
    "rules": {
      "is": "Þú færð sex fána. Veldu landið sem hver fáni tilheyrir.",
      "en": "You get six flags. Pick the country each flag belongs to."
    },
    "category": "other"
  },
  {
    "pack": "logic",
    "id": "slitherlink",
    "routes": {
      "is": "/lykkja-dagsins/",
      "en": "/daily-slitherlink/"
    },
    "name": {
      "is": "Lykkja dagsins",
      "en": "Daily Slitherlink"
    },
    "description": {
      "is": "Teiknaðu eina lokaða lykkju eftir tölunum.",
      "en": "Draw one closed loop using the clues."
    },
    "rules": {
      "is": "Talan í reit segir hversu margar hliðar hans eiga að vera hluti af lykkjunni. Línan má ekki greinast eða krossast.",
      "en": "Each clue shows how many of its cell’s four sides the loop uses. The loop can’t cross or branch."
    },
    "category": "logic"
  },
  {
    "pack": "logic",
    "id": "nurikabe",
    "routes": {
      "is": "/eyjar-dagsins/",
      "en": "/daily-nurikabe/"
    },
    "name": {
      "is": "Eyjar dagsins",
      "en": "Daily Nurikabe"
    },
    "description": {
      "is": "Skiptu borðinu í eyjar og eitt samfellt haf.",
      "en": "Separate the islands with one connected sea."
    },
    "rules": {
      "is": "Hver eyja hefur eina tölu sem segir stærð hennar. Hafið þarf að vera samfellt, án heilla 2×2 svæða.",
      "en": "Each island contains one clue giving its size. The sea must be connected and contain no solid 2×2 block."
    },
    "category": "logic"
  },
  {
    "pack": "logic",
    "id": "hitori",
    "routes": {
      "is": "/hitori-dagsins/",
      "en": "/daily-hitori/"
    },
    "name": {
      "is": "Hitori dagsins",
      "en": "Daily Hitori"
    },
    "description": {
      "is": "Skyggðu reiti svo engin tala endurtaki sig.",
      "en": "Shade cells so no visible number repeats in a row or column."
    },
    "rules": {
      "is": "Skyggðir reitir mega ekki snertast á hlið. Óskyggðu reitirnir þurfa að tengjast um hliðar.",
      "en": "Shaded cells must not touch along an edge. All unshaded cells must be connected by edges."
    },
    "category": "logic"
  },
  {
    "pack": "logic",
    "id": "tents",
    "routes": {
      "is": "/tjold-dagsins/",
      "en": "/daily-tents-and-trees/"
    },
    "name": {
      "is": "Tjöld dagsins",
      "en": "Daily Tents & Trees"
    },
    "description": {
      "is": "Finndu tjaldstæði við hvert tré.",
      "en": "Pitch exactly one tent next to each tree."
    },
    "rules": {
      "is": "Paraðu einstakt tjald við hvert tré meðfram hlið. Tjöld mega ekki snertast, ekki heldur á ská. Tölurnar telja tjöld í röðum og dálkum.",
      "en": "Pair each tree with a different tent directly beside it. Tents cannot touch, even diagonally. The clues count tents in each row and column."
    },
    "category": "logic"
  },
  {
    "pack": "logic",
    "id": "starbattle",
    "routes": {
      "is": "/stjornur-dagsins/",
      "en": "/daily-star-battle/"
    },
    "name": {
      "is": "Stjörnur dagsins",
      "en": "Daily Star Battle"
    },
    "description": {
      "is": "Settu tvær stjörnur í hverja röð, dálk og svæði.",
      "en": "Place two stars in every row, column, and region."
    },
    "rules": {
      "is": "Stjörnur mega ekki snertast, ekki einu sinni á ská.",
      "en": "Stars cannot touch, even diagonally."
    },
    "category": "logic"
  },
  {
    "pack": "number",
    "id": "skyscrapers",
    "routes": {
      "is": "/skyskrapar-dagsins/",
      "en": "/daily-skyscrapers/"
    },
    "name": {
      "is": "Skýjakljúfar dagsins",
      "en": "Daily Skyscrapers"
    },
    "description": {
      "is": "Byggðu eftir vísbendingum um það sem sést.",
      "en": "Use the outside clues to place buildings of different heights."
    },
    "rules": {
      "is": "Notaðu hverja hæð einu sinni í hverri röð og dálki. Hærri hús fela lægri hús fyrir aftan sig.",
      "en": "Use every height once per row and column. A taller building hides shorter buildings behind it."
    },
    "category": "numbers"
  },
  {
    "pack": "number",
    "id": "futoshiki",
    "routes": {
      "is": "/misstor-dagsins/",
      "en": "/daily-futoshiki/"
    },
    "name": {
      "is": "Misstórar tölur",
      "en": "Daily Futoshiki"
    },
    "description": {
      "is": "Fylltu reitina og fylgdu stærðarmerkjunum.",
      "en": "Fill the grid and follow the inequality signs."
    },
    "rules": {
      "is": "Hver tala kemur einu sinni fyrir í hverri röð og dálki. Opna hlið merkisins snýr að stærri tölunni.",
      "en": "Each number appears once per row and column. The open end of each sign points to the larger number."
    },
    "category": "numbers"
  },
  {
    "pack": "number",
    "id": "magic-square",
    "routes": {
      "is": "/tofraferningur-dagsins/",
      "en": "/daily-magic-square/"
    },
    "name": {
      "is": "Töfraferningur dagsins",
      "en": "Daily Magic Square"
    },
    "description": {
      "is": "Láttu raðir, dálka og hornalínur fá sömu summu.",
      "en": "Make all rows, columns, and diagonals add up to the same total."
    },
    "rules": {
      "is": "Notaðu hverja tölu frá 1 til 9 einu sinni.",
      "en": "Use each digit from 1 to 9 exactly once."
    },
    "category": "numbers"
  },
  {
    "pack": "number",
    "id": "number-path",
    "routes": {
      "is": "/talnaslod-dagsins/",
      "en": "/daily-number-path/"
    },
    "name": {
      "is": "Talnaslóð dagsins",
      "en": "Daily Number Path"
    },
    "description": {
      "is": "Fylltu í tölurnar sem vantar í slóðina.",
      "en": "Fill in the missing numbers to complete the path."
    },
    "rules": {
      "is": "Næstu tölur í röðinni þurfa að snertast, á hlið eða á ská.",
      "en": "Consecutive numbers must touch along an edge or at a corner."
    },
    "category": "numbers"
  },
  {
    "pack": "number",
    "id": "sum-blocks",
    "routes": {
      "is": "/summureitir-dagsins/",
      "en": "/daily-sum-blocks/"
    },
    "name": {
      "is": "Summureitir dagsins",
      "en": "Daily Sum Blocks"
    },
    "description": {
      "is": "Fylltu reitina svo summurnar passi.",
      "en": "Fill the open cells to match the sums."
    },
    "rules": {
      "is": "Notaðu 1–9 án endurtekningar í hverri samfelldri röð eða dálki. Örvarnar sýna í hvaða átt summan gildir.",
      "en": "Use 1–9 without repeats within a run. The arrows show whether a clue applies across or down."
    },
    "category": "numbers"
  },
  {
    "pack": "word",
    "id": "mini-crossword",
    "routes": {
      "is": "/litil-krossgata/",
      "en": "/daily-mini-crossword/"
    },
    "name": {
      "is": "Litla krossgátan",
      "en": "Daily Mini Crossword"
    },
    "description": {
      "is": "Notaðu vísbendingarnar til að leysa krossgátuna.",
      "en": "Solve a small crossword from its clues."
    },
    "rules": {
      "is": "Veldu reit eða vísbendingu og skrifaðu svarið. Orð sem mætast deila staf.",
      "en": "Select a square or clue and type your answer. Crossing words share a letter."
    },
    "category": "words"
  },
  {
    "pack": "word",
    "id": "cryptogram",
    "routes": {
      "is": "/dulmal-dagsins/",
      "en": "/daily-cryptogram/"
    },
    "name": {
      "is": "Dulmál dagsins",
      "en": "Daily Cryptogram"
    },
    "description": {
      "is": "Ráððu í setninguna þar sem stöfunum hefur verið víxlað.",
      "en": "Decode a phrase written in a letter-substitution cipher."
    },
    "rules": {
      "is": "Hver dulstafur stendur alltaf fyrir sama stafinn. Notaðu stutt orð til að koma þér af stað.",
      "en": "Each cipher letter always stands for the same plain letter. Short words are a good starting point."
    },
    "category": "words"
  },
  {
    "pack": "word",
    "id": "word-hunt",
    "routes": {
      "is": "/stafaleit-dagsins/",
      "en": "/daily-word-hunt/"
    },
    "name": {
      "is": "Stafaleit dagsins",
      "en": "Daily Word Hunt"
    },
    "description": {
      "is": "Myndaðu orð með stöfum sem liggja saman.",
      "en": "Make words by linking neighbouring letters."
    },
    "rules": {
      "is": "Stafir geta snertst á hlið eða á ská. Ekki nota sama reitinn tvisvar í einu orði. Náðu þeim fjölda orða sem er gefinn upp.",
      "en": "Letters can touch along an edge or diagonally. Don’t use the same tile twice in one word. Find enough words to hit the daily target."
    },
    "category": "words"
  },
  {
    "pack": "word",
    "id": "rebus",
    "routes": {
      "is": "/myndagisk-dagsins/",
      "en": "/daily-rebus/"
    },
    "name": {
      "is": "Myndagisk dagsins",
      "en": "Daily Rebus"
    },
    "description": {
      "is": "Finndu orð eða orðasamband sem myndin gefur til kynna.",
      "en": "Work out the word or saying hidden in the picture clue."
    },
    "rules": {
      "is": "Taktu eftir því hvar stafirnir standa, hvað vantar og hvað endurtekur sig.",
      "en": "Pay attention to where the letters sit, what’s missing, and what repeats."
    },
    "category": "words"
  },
  {
    "pack": "word",
    "id": "letter-box",
    "routes": {
      "is": "/stafabox-dagsins/",
      "en": "/daily-letter-box/"
    },
    "name": {
      "is": "Stafabox dagsins",
      "en": "Daily Letter Box"
    },
    "description": {
      "is": "Keðjaðu saman orð og notaðu alla stafina.",
      "en": "Chain words together and use all the letters."
    },
    "rules": {
      "is": "Næsti stafur þarf að vera á annarri hlið kassans. Nýtt orð byrjar á síðasta staf fyrra orðs.",
      "en": "Consecutive letters must come from different sides. Start each new word with the previous word’s final letter."
    },
    "category": "words"
  },
  {
    "pack": "visual",
    "id": "jigsaw",
    "routes": {
      "is": "/pusl-dagsins/",
      "en": "/daily-jigsaw/"
    },
    "name": {
      "is": "Púsl dagsins",
      "en": "Daily Jigsaw"
    },
    "description": {
      "is": "Settu myndina saman úr bútunum.",
      "en": "Put the picture back together."
    },
    "rules": {
      "is": "Ýttu á tvo búta til að skipta á þeim. Settu alla tólf á réttan stað.",
      "en": "Tap two tiles to swap them. Put all twelve in the right places."
    },
    "category": "other"
  },
  {
    "pack": "visual",
    "id": "spot-difference",
    "routes": {
      "is": "/finndu-muninn/",
      "en": "/daily-spot-the-difference/"
    },
    "name": {
      "is": "Finndu muninn",
      "en": "Daily Spot the Difference"
    },
    "description": {
      "is": "Finndu það sem er ólíkt á myndunum tveimur.",
      "en": "Find what’s different between the two pictures."
    },
    "rules": {
      "is": "Ýttu þar sem þú sérð mun, á hvorri myndinni sem er. Munurinn er á fimm stöðum.",
      "en": "Tap a changed spot on either picture. There are five differences."
    },
    "category": "other"
  },
  {
    "pack": "visual",
    "id": "memory-sequence",
    "routes": {
      "is": "/minnisrod-dagsins/",
      "en": "/daily-memory-sequence/"
    },
    "name": {
      "is": "Minnisröð dagsins",
      "en": "Daily Memory Sequence"
    },
    "description": {
      "is": "Leggðu röðina á minnið og endurtaktu hana.",
      "en": "Watch the sequence, then play it back."
    },
    "rules": {
      "is": "Horfðu á reitina sem kvikna og ýttu á þá í sömu röð. Byrjaðu á þremur og bættu einum við í hvert skipti.",
      "en": "Watch which pads light up, then tap them in the same order. Start with three and work up to eight."
    },
    "category": "other"
  },
  {
    "pack": "quiz",
    "id": "country-outlines",
    "routes": {
      "is": "/landautlinur-dagsins/",
      "en": "/daily-country-outlines/"
    },
    "name": {
      "is": "Landaútlínur dagsins",
      "en": "Daily Country Outlines"
    },
    "description": {
      "is": "Þekktu löndin af útlínum þeirra.",
      "en": "Recognise countries from their silhouettes."
    },
    "rules": {
      "is": "Skrifaðu heiti landsins. Þú færð sex tilraunir.",
      "en": "Type the country name. You get six guesses."
    },
    "category": "other"
  },
  {
    "pack": "quiz",
    "id": "movie-emoji",
    "routes": {
      "is": "/myndir-i-taknum/",
      "en": "/daily-movie-emoji/"
    },
    "name": {
      "is": "Bíómyndir í táknum",
      "en": "Daily Movie Emojis"
    },
    "description": {
      "is": "Giskaðu á bíómyndina út frá táknunum.",
      "en": "Guess the film from its emoji clues."
    },
    "rules": {
      "is": "Skrifaðu titilinn. Táknin geta vísað í titilinn, persónurnar eða söguþráðinn.",
      "en": "Type the title. The emojis can hint at the title, characters, or plot."
    },
    "category": "other"
  },
  {
    "pack": "unblock",
    "id": "unblock",
    "routes": {
      "en": "/daily-unblock/",
      "is": "/losadu-kubbinn/"
    },
    "name": {
      "en": "Daily Unblock",
      "is": "Losaðu kubbinn"
    },
    "description": {
      "en": "Slide the blocks out of the way and free the red one.",
      "is": "Færðu hina kubbana úr vegi og losaðu þann rauða."
    },
    "rules": {
      "en": "Blocks can only slide along their length. Bring the red block to the opening on the right.",
      "is": "Kubbar renna bara eftir endilöngu. Komdu rauða kubbnum að opinu hægra megin."
    },
    "category": "logic"
  },
  {
    "pack": "flow",
    "id": "color-flow",
    "routes": {
      "en": "/daily-color-flow/",
      "is": "/litaslod-dagsins/"
    },
    "name": {
      "en": "Daily Color Flow",
      "is": "Litaslóð dagsins"
    },
    "description": {
      "en": "Connect the matching pairs without crossing paths.",
      "is": "Tengdu pörin án þess að leiðirnar krossist."
    },
    "rules": {
      "en": "Connect pairs with the same color and number. Move only up, down, left or right. Fill every square without crossing a path.",
      "is": "Tengdu reiti með sama lit og númeri. Farðu lárétt eða lóðrétt. Fylltu alla reiti án þess að leiðirnar krossist."
    },
    "category": "logic"
  },
  ...hundredDailies
];

export const newGameById = Object.fromEntries(newDailies.map(game => [game.id,game]));
export const newSeparateEnglish = ['wordsearch','mini-crossword','cryptogram','word-hunt','rebus','letter-box',...hundredWordIds];
