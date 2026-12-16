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
      "is": "Ýttu á reit til að snúa pípunni. Bláar pípur tengjast vatnsbólinu í miðjunni. Rauðir punktar sýna hvar vatnið lekur út. Tengdu allar pípurnar án þess að skilja eftir opinn enda.",
      "en": "Tap a tile to rotate it. Blue pipes carry water from the fixed source in the middle. Red dots show where water escapes. Connect every pipe and seal every leak."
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
      "is": "Dragðu yfir orðið eða ýttu á fyrsta og síðasta stafinn. Orðin geta legið lárétt, lóðrétt eða á ská. Þú getur byrjað á hvorum endanum sem er.",
      "en": "Drag across a word or tap its first and last letters. Words run horizontally, vertically or diagonally. You can start at either end."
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
      "is": "Þú færð sex fána. Veldu land fyrir hvern fána. Þú getur breytt valinu þar til þú staðfestir svarið.",
      "en": "Pick a country for each of six flags. You can change your choice until you confirm it."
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
      "is": "Talan í reit segir hversu margar hliðar hans eiga að vera hluti af lykkjunni. Línan má ekki greinast eða krossast. Þegar þú athugar lausnina sýna hringir lausa enda og ferningar hvar of margar línur mætast.",
      "en": "Each clue counts the sides of its cell that the loop uses. The loop can’t cross or branch. When you check, rings mark open ends and squares mark dots where too many edges meet."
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
      "is": "Settu tvær stjörnur á hvert litað svæði, í hverja röð og hvern dálk. Stjörnur mega ekki snertast, ekki einu sinni á ská. Teljarinn sýnir fjöldann á svæðinu sem þú merktir síðast.",
      "en": "Place two stars in each colored region, row and column. Stars cannot touch, even diagonally. The region counter follows the last square you marked."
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
      "is": "Notaðu hæðirnar 1–4 einu sinni í hverri röð og hverjum dálki. Hærri hús fela lægri hús fyrir aftan sig. Horfðu í átt örvarinnar. 2/3 þýðir að þú sérð tvö hús en átt að sjá þrjú.",
      "en": "Use heights 1–4 once per row and column. Look along each arrow. Taller buildings hide shorter ones behind them. A count of 2/3 means you can see two buildings and need to see three."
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
      "is": "Notaðu hverja tölu frá 1 til 9 einu sinni. Summan í hverri röð, hverjum dálki og á hvorri hornalínu á að vera 15. Örvarnar neðst sýna summur hornalínanna.",
      "en": "Use each digit from 1 to 9 exactly once. Every row, column and diagonal must add up to 15. The arrows below the grid show the two diagonal sums."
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
      "is": "Tölur sem koma hver á eftir annarri frá 1 til 16 þurfa að snertast á hlið eða á ská. Á lyklaborði slærðu báða tölustafina inn í sama reit.",
      "en": "Consecutive numbers from 1 to 16 must touch along an edge or at a corner. For a two-digit number, type both digits in the same square."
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
      "is": "Notaðu tölurnar 1–9 án endurtekningar í hverri samfelldri röð eða dálki. Leggðu saman í átt örvarinnar. 7/12 þýðir að summan er 7 og það vantar 5.",
      "en": "Use 1–9 without repeats in each run. Add the digits in the direction of the arrow. A total of 7/12 means you have 7 and need 5 more."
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
      "is": "Veldu vísbendingu til að skrifa lárétt eða lóðrétt. Skrifaðu einn staf í einu eða límdu allt orðið inn. Orð sem mætast deila staf.",
      "en": "Select an across or down clue. Type one letter at a time or paste the whole word. Crossing words share a letter."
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
      "is": "Hver dulstafur stendur fyrir einn staf. Yfirstrikaðir stafir eru í notkun. Veldu fyrri dulstafinn og eyddu svarinu þar áður en þú notar stafinn annars staðar.",
      "en": "Each cipher letter stands for one distinct letter. Crossed-out letters are in use. To reuse one, select its current cipher letter and press delete first."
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
      "is": "Finndu fimm orð af lista dagsins. Veldu að minnsta kosti þrjá reiti sem tengjast á hlið eða á ská. Notaðu hvern reit aðeins einu sinni í orði. Ýttu á fyrri reit til að stytta orðið.",
      "en": "Find five words from today’s list. Link at least three tiles along edges or diagonals. Use each tile once per word. Tap an earlier tile to go back to it."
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
      "is": "Notaðu alla stafina í keðju orða. Hvert orð þarf að vera að minnsta kosti þrír stafir. Skiptu um hlið eftir hvern staf. Síðasti stafur orðs verður fyrsti stafur næsta orðs.",
      "en": "Use every letter in a chain of words of at least three letters each. Switch sides after each letter. The last letter of each word starts the next one."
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
      "is": "Fylgstu með reitunum sem kvikna. Ýttu svo á þá í sömu röð eða notaðu tölutakkana 1–9. Röðin lengist úr þremur tölum í átta.",
      "en": "Watch the pads light up, then tap them in order or use the number keys 1–9. The sequence grows from three numbers to eight."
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
      "is": "Þú færð sex tilraunir. Skrifaðu heiti landsins á íslensku eða ensku. Sama land telur aðeins einu sinni þótt þú skiptir um tungumál.",
      "en": "You get six guesses. Enter a country in English or Icelandic. Guessing the same country in both languages only counts once."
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
      "is": "Táknin vísa í titil, persónur eða söguþráð. Þú færð sex tilraunir. Eftir tvær rangar ágiskanir geturðu séð fyrsta stafinn og lengd hvers orðs í enska titlinum.",
      "en": "The emojis hint at the title, characters or plot. You get six guesses. After two misses you can reveal the first letter and the length of each word in the English title."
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
