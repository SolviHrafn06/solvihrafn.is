export const gameNotes = {
  'sudoku': {
    related: 'futoshiki',
    en: "A row needs 2 and 7. If the first gap has a 7 in its column, put 2 there. Now check the box that gained a 2.",
    is: "Í röð vantar 2 og 7. Ef 7 er þegar í dálki fyrri auða reitsins fer 2 þar. Skoðaðu nú kassann sem fékk tvistinn.",
  },
  'ord': {
    related: 'missing',
    en: "If you try a double letter and only one copy gets a color, keep one copy in your next guess. Use the spare space to test a new consonant.",
    is: "Ef þú prófar tvöfaldan staf og aðeins annar þeirra verður grænn eða gulur skaltu halda einum í næstu tilraun. Prófaðu nýjan samhljóða í stað hins.",
  },
  'domino': {
    related: 'sum-blocks',
    en: "A two-square region needs a total of 5. Before committing a 2–3 domino, check whether its 2 would be more useful across the border in a neighboring region.",
    is: "Tveir reitir eiga saman að gefa 5. Áður en þú leggur 2–3 steininn þar skaltu athuga hvort betra sé að leggja hann yfir mörkin svo tvisturinn nýtist á næsta svæði.",
  },
  'lag': {
    related: 'soundcheck',
    en: "On the first listen, tap the beat. On the next, listen just for the instrument that starts between beats. A familiar bass entrance can identify the song before the vocals start.",
    is: "Sláðu taktinn við fyrstu hlustun. Hlustaðu svo eftir hljóðfærinu sem kemur inn milli slaga. Stundum þekkirðu lagið á bassanum áður en söngurinn byrjar.",
  },
  'wiki': {
    related: 'iceland-uncovered',
    en: "Work backwards from the target. For a small town, look for its region or a nearby landmark. A list of towns in that region can save several clicks through national history.",
    is: "Hugsaðu aftur á bak frá markinu. Ef þú leitar að litlum bæ gæti listi yfir byggðarlög í sama landshluta sparað þér marga smelli í gegnum sögu landsins.",
  },
  'skak': {
    related: 'knight-route',
    en: "Before playing a tempting check, find every square the king could escape to. Then see whether another piece can block the check or capture the attacker. Try the strongest reply on the practice board.",
    is: "Áður en þú skákar skaltu finna alla flóttareiti kóngsins. Getur annar maður farið á milli eða tekið þann sem skákar? Prófaðu sterkasta svarið á æfingaborðinu.",
  },
  'fyrst': {
    related: 'invention-desk',
    en: "Arrange the five events from oldest to newest. Pick two you can date and use them as boundaries. For each remaining event, ask whether it happened before both, between them or after both.",
    is: "Raðaðu atburðunum fimm frá þeim elsta til þess nýjasta. Veldu tvo sem þú getur tímasett. Gerðist hver hinna á undan báðum, á milli þeirra eða á eftir báðum?",
  },
  'tengingar': {
    related: 'odd-word',
    en: "Suppose you see bass, drum, flute and harp. Bass could be a fish too. Before submitting the instruments, look for three other fish and a fifth instrument.",
    is: "Ef þú sérð mús, skjá, lyklaborð og prentara gæti músin líka tilheyrt dýrahópi. Leitaðu að þremur öðrum dýrum og fimmta tölvuhlutnum áður en þú velur.",
  },
  'tolur': {
    related: 'factor-map',
    en: "Build the target from the six numbers. For 98, first look for ways to make 100 and 2 with separate tiles. For example, 25 × 4 − (5 − 3) leaves two tiles unused.",
    is: "Reyndu að ná markinu með tölunum sex. Ef markið er 98 skaltu búa til 100 og 2 úr sitt hvorum tölunum. Með 25 × 4 − (5 − 3) áttu enn tvær tölur eftir.",
  },
  'putt': {
    related: 'laser-lab',
    en: "For a bank shot off a straight wall, imagine a second hole the same distance behind the wall. Aim towards that imaginary hole to estimate where the ball should bounce.",
    is: "Ef þú vilt láta boltann skoppa af beinum vegg skaltu ímynda þér aðra holu jafnlangt handan veggjarins. Miðaðu á hana til að finna hvar boltinn á að lenda á veggnum.",
  },
  'code': {
    example: {
      diagram: '1234 → 0 + 4',
      en: ['Four clues in one guess', 'All four digits are present and all are in the wrong place. Which code fits the feedback, 2143 or 2314?', '2143 works. The first two digits trade places and so do the last two. In 2314 the 4 stays in its original position, which would score one exact match. Other codes are still possible, but you can rule out 5 and 6.'],
      is: ['Fjórar vísbendingar í einni tilraun', 'Allar fjórar tölurnar eru réttar en allar á röngum stað. Hvor kóðinn kemur til greina, 2143 eða 2314?', '2143 passar. Fyrstu tvær tölurnar víxlast og síðustu tvær líka. Í 2314 er 4 á sínum stað og þá væri ein tala á réttum stað. Fleiri kóðar koma til greina en þú getur útilokað 5 og 6.'],
    },
    related: 'black-box',
    en: "Try 1234, then 1235. Add the right-place and wrong-place counts each time. If the total rises by one, 5 belongs in the code and 4 is out. You still need to locate the 5.",
    is: "Prófaðu 1234 og svo 1235. Leggðu saman fjölda réttra talna á réttum og röngum stað í hvort sinn. Hækki summan um einn er 5 í kóðanum en 4 ekki. Enn á eftir að staðsetja fimmuna.",
  },
  'lights': {
    related: 'pixel-diff',
    en: "Clear the top row by tapping directly below each lit tile. Repeat one row lower. If lights remain on the bottom, change the opening taps in the top row and chase the lights down again.",
    is: "Slökktu á efstu röðinni með því að ýta beint fyrir neðan hvert ljós sem logar. Haltu áfram niður borðið. Logi enn ljós neðst skaltu breyta fyrstu ýtingunum efst og reyna aftur.",
  },
  'picture': {
    example: {
      diagram: '□ □ □ □ □ □ □ □ □ □',
      en: ['Which squares are certain?', 'A row of ten has the single clue 7. Can you fill some squares before you know where the run starts?', 'Fill squares 4 to 7. The run can start no later than square 4 and end no earlier than square 7, so those four are filled whichever way it lies.'],
      is: ['Hvaða reitir eru öruggir?', 'Tíu reita röð hefur eina vísbendingu: 7. Geturðu fyllt einhverja reiti án þess að vita hvar röðin byrjar?', 'Fylltu reiti 4 til 7. Röðin byrjar í síðasta lagi á reit 4 og endar í fyrsta lagi á reit 7, svo þessir fjórir eru fylltir hvernig sem hún liggur.'],
    },
    related: 'thermometers',
    en: "Count the gaps too. In a row of six, the clue 2 3 needs all six spaces. Fill two squares, leave one empty and fill the last three. Now read those columns.",
    is: "Teldu bilin líka. Í sex reita röð tekur vísbendingin 2 3 allt plássið. Fylltu tvo reiti, skildu einn eftir auðan og fylltu síðustu þrjá. Skoðaðu svo dálkana.",
  },
  'slide': {
    related: 'unblock',
    en: "To move a tile left, bring the gap to its left side first. After the slide, circle the gap around the tile using the row above or below so you can slide it left again.",
    is: "Til að færa flís til vinstri þarftu fyrst autt pláss vinstra megin við hana. Færðu auða reitinn svo í kringum flísina um næstu röð til að geta endurtekið leikinn.",
  },
  'maze': {
    related: 'ice-slide',
    en: "Trace back from the flag to the first fork before moving. If the flag sits at the end of a long corridor, you only need to compare routes to that fork.",
    is: "Rektu leiðina frá fánanum að fyrstu vegamótum áður en þú ferð af stað. Ef fáninn er innst á löngum gangi nægir að bera saman leiðir að vegamótunum.",
  },
  'pegs': {
    related: 'sokoban',
    en: "Plan the last jump first. Two pegs must stand side by side with a free landing beyond them. Leaving the last two in opposite corners makes the finish impossible.",
    is: "Hugsaðu fyrst um síðasta stökkið. Þá þurfa tveir pinnar að standa hlið við hlið með lausu plássi handan við þá. Ef þeir enda í sitt hvoru horninu er engin leið að klára.",
  },
  'scrambles': {
    related: 'word-trail',
    en: "Try grouping letters that often travel together. With T, H, G, I and L, hold GHT at the end and swap the two remaining letters to make LIGHT.",
    is: "Leitaðu að stöfum sem fara oft saman. Ef þú færð R, U, A, T og S skaltu prófa ST fremst og UR aftast. Með A í miðjunni færðu STAUR.",
  },
  'missing': {
    related: 'mini-crossword',
    en: "For a clue like “part of a tree” and B _ R _, try BARK. If the clue changes to “animal with feathers”, the very same gaps give BIRD. Read the clue again before submitting.",
    is: "Með B _ R _ og vísbendingunni „húsgagn“ passar BORÐ. Ef vísbendingin er „ung manneskja“ passar BARN í sömu eyður. Lestu vísbendinguna aftur áður en þú svarar.",
  },
  'ladder': {
    related: 'scrambles',
    en: "Count the positions that differ. CAT and DOG differ in three places, so you need at least three changes. CAT → COT → DOT → DOG reaches that limit.",
    is: "Teldu sætin þar sem stafirnir eru ólíkir. HÚS og MÚR eru ólík í tveimur sætum. HÚS → MÚS → MÚR sýnir að tvær breytingar duga.",
  },
  'totals': {
    related: 'sum-blocks',
    en: "A row totaling 12 already contains 3 and 5. The last cell must be 4. If you used 4 elsewhere, revisit that choice because each digit from 1 to 9 appears just once.",
    is: "Í röð með summuna 12 eru þegar 3 og 5. Síðasta talan verður að vera 4. Hafirðu sett 4 annars staðar skaltu skoða þá ákvörðun aftur því hver tala frá 1 til 9 kemur aðeins einu sinni fyrir.",
  },
  'balance': {
    related: 'tolur',
    en: "Add both sides before moving anything. With 8, 7, 5 and 4 the total is 24, so aim for 12 on one side. Pairing 8 with 4 leaves exactly 12 on the other.",
    is: "Leggðu allar tölurnar saman áður en þú færir þær. Tölurnar 8, 7, 5 og 4 gefa 24. Þá viltu fá 12 öðrum megin. Með 8 og 4 saman verða nákvæmlega 12 eftir.",
  },
  'binary': {
    related: 'checker-fix',
    en: "Look for a gap between matching digits. In 1 _ 1 the middle has to be 0 to avoid three ones in a row. Check vertically for another pair around that new zero.",
    is: "Leitaðu að bili milli eins talna. Í 1 _ 1 verður miðjan að vera 0 svo þrír ásar lendi ekki saman. Athugaðu hvort nýja núllið hjálpi í dálkinum líka.",
  },
  'mines': {
    related: 'hidden-fleet',
    en: "A 1 touches only two covered squares. If a neighboring 1 touches those same two and one extra, that extra square is safe. Both clues count the same mine.",
    is: "Ás liggur að aðeins tveimur huldum reitum. Ef næsti ás liggur að sömu tveimur og einum í viðbót er óhætt að opna aukareitinn. Báðir ásarnir telja sömu sprengjuna.",
  },
  'queens': {
    related: 'bishop-route',
    en: "Trace both diagonals after placing a queen. A square two rows down and two columns over is still under attack, even if the row and column are empty.",
    is: "Rektu báðar skálínurnar eftir að þú setur niður drottningu. Reitur tveimur röðum neðar og tveimur dálkum til hliðar er enn í skotlínu þótt röðin og dálkurinn séu auðir.",
  },
  'bridges': {
    related: 'slitherlink',
    en: "Two islands marked 1 could finish each other with a single bridge. If any other islands remain, that would cut the pair off from the network. Look in another direction.",
    is: "Tvær eyjar merktar 1 gætu tengst með einni brú. Ef fleiri eyjar eru á borðinu myndi það einangra þessar tvær. Leitaðu að leið í aðra átt.",
  },
  'pipes': {
    related: 'color-flow',
    en: "A bend in a corner has just one safe orientation. Turn both openings inward, then check what the two adjacent pipes must connect to.",
    is: "Hornbeygja í horni borðsins getur aðeins snúið á einn veg. Snúðu báðum opum inn á borðið og skoðaðu hvaða tengingar nágrannar hennar þurfa.",
  },
  'sokoban': {
    related: 'unblock',
    en: "Before pushing a crate against a wall, check for a goal along that wall. You can slide the crate alongside it, but you can never stand behind the wall to push it back.",
    is: "Áður en þú ýtir kassa upp að vegg skaltu leita að marki við sama vegg. Þú getur ýtt kassanum meðfram veggnum en kemst aldrei bak við hann til að ýta honum frá.",
  },
  'tangram': {
    related: 'shape-fit',
    en: "Find the narrowest point of the silhouette. Compare the tips of your pieces there first. A matching angle can still leave a sliver of space that no piece fills.",
    is: "Finndu mjósta odd útlínunnar. Prófaðu horn bitanna þar fyrst. Þótt hornið passi getur mjó ræma orðið eftir sem enginn biti fyllir.",
  },
  'wordsearch': {
    related: 'word-hunt',
    en: "For a word like QUIET, find Q and look for a neighboring U. Keep going in that same direction to test I, E and T.",
    is: "Ef þú leitar að ÞOKA skaltu finna Þ og leita að O við hliðina. Haltu áfram í sömu átt og athugaðu hvort K og A komi á eftir.",
  },
  'flags': {
    related: 'country-outlines',
    en: "Read stripes from the pole outward. Ireland and Côte d’Ivoire both have white in the middle. Green comes first for Ireland and orange comes first for Côte d’Ivoire.",
    is: "Lestu rendurnar frá stönginni. Írland og Fílabeinsströndin eru bæði með hvítt í miðjunni. Grænt er næst stönginni á írska fánanum en appelsínugult á fána Fílabeinsstrandarinnar.",
  },
  'slitherlink': {
    related: 'bridges',
    en: "Where a 3 shares a side with a 0, that side must stay empty. Draw the other three sides of the 3. Check the two bends before extending either end.",
    is: "Þar sem 3 og 0 eiga sameiginlega hlið verður hún að vera auð. Teiknaðu hinar þrjár hliðar þristins. Skoðaðu báðar beygjurnar áður en þú lengir línuna.",
  },
  'nurikabe': {
    related: 'hitori',
    en: "An island marked 1 is complete. Mark its edge neighbors as sea. If three corners of a 2 × 2 block are now sea, the fourth must be land.",
    is: "Eyja merkt 1 er fullgerð. Merktu sjó við allar hliðar hennar. Ef þrír reitir í 2 × 2 ferningi eru nú sjór verður sá fjórði að vera land.",
  },
  'hitori': {
    example: {
      diagram: '6  2  6  2',
      en: ['Which ends must go?', 'In this stretch of a row, visible digits cannot repeat and shaded squares cannot share an edge. Which two squares must you shade?', 'Shade the first and last. Shading the second would leave both neighboring sixes visible. Shading the third would leave both twos visible. The middle pair must stay, so their duplicates at the ends have to go.'],
      is: ['Hvaða reiti á að skyggja?', 'Hér er hluti úr röð. Sama tala má ekki sjást tvisvar og skyggðir reitir mega ekki deila hlið. Hvaða tvo reiti þarf að skyggja?', 'Skyggðu fyrsta og síðasta reitinn. Ef þú skyggir annan reitinn þurfa báðar sexurnar að sjást. Ef þú skyggir þann þriðja þurfa báðir tvistarnir að sjást. Miðjuparið verður því að sjást og þá þarf að skyggja endana.'],
    },
    related: 'nurikabe',
    en: "In a row reading 4, 7, 4, keep the 7 visible. Shading it would force both adjacent 4s to stay visible, leaving a repeat.",
    is: "Í röðinni 4, 7, 4 verður sjöan að sjást. Ef þú skyggir á hana þurfa báðir fjarkarnir að sjást og þá kemur sama talan tvisvar fyrir.",
  },
  'tents': {
    related: 'starbattle',
    en: "A tree in the top left corner has two possible neighbors. If the top row calls for zero tents, its tent must go directly below it.",
    is: "Tré efst í vinstra horni á tvo mögulega nágranna. Ef engin tjöld eiga að vera í efstu röð verður tjaldið að standa beint undir trénu.",
  },
  'starbattle': {
    related: 'tents',
    en: "Only one star fits in a 2 × 2 square. If a region fits inside two such squares, each square needs one of the region’s stars. Exclude any cells outside that region in those squares.",
    is: "Aðeins ein stjarna kemst í 2 × 2 ferning. Rúmist heilt svæði í tveimur aðskildum slíkum ferningum þarf hvor sína stjörnu af svæðinu. Útilokaðu aðra reiti í ferningunum.",
  },
  'skyscrapers': {
    example: {
      diagram: '→  2  4  1  3  ←',
      en: ['Two views of one street', 'Each number is a building height. Taller buildings hide shorter ones behind them. How many buildings can you see from each end?', 'Two from either end, but they are different pairs. From the left you see 2 and 4. From the right you see 3, skip the hidden 1, then see 4. Count only new record heights as you go.'],
      is: ['Ein gata frá tveimur sjónarhornum', 'Hver tala sýnir hæð húss. Hærri hús skyggja á lægri hús fyrir aftan þau. Hvað sjást mörg hús frá hvorum enda?', 'Tvö frá hvorum enda en það eru ekki sömu pörin. Frá vinstri sérðu 2 og 4. Frá hægri sérðu 3, sleppir ásnum sem er hulinn og sérð svo 4. Teldu aðeins hús sem eru hærri en öll þau sem þú hefur séð á leiðinni.'],
    },
    related: 'futoshiki',
    en: "Read 2, 1, 4, 3 from the left. The 2 hides the 1 and the 4 hides the 3. Only two buildings show. Try reading it backwards to check the opposite clue.",
    is: "Lestu 2, 1, 4, 3 frá vinstri. Tvisturinn skyggir á ásinn og fjarkinn á þristinn. Tvö hús sjást. Lestu nú frá hægri til að athuga vísbendinguna hinum megin.",
  },
  'futoshiki': {
    related: 'skyscrapers',
    en: "In a chain A < B < C using 1 to 4, B can only be 2 or 3. If its column already has a 2, you know B and C immediately.",
    is: "Í keðjunni A < B < C með tölunum 1 til 4 getur B aðeins verið 2 eða 3. Ef 2 er þegar í dálki B veistu strax bæði B og C.",
  },
  'magic-square': {
    related: 'symbol-sum',
    en: "The four lines through the center total 60. Together they count all nine digits once, plus the center three extra times. Subtract 45 and divide by three to find the center.",
    is: "Línurnar fjórar um miðjuna gefa samtals 60. Þar eru allar níu tölurnar taldar einu sinni og miðjan þrisvar í viðbót. Dragðu 45 frá og deildu með þremur til að finna miðjuna.",
  },
  'number-path': {
    related: 'knight-route',
    en: "If 6 and 8 are two diagonal steps apart, only one square touches both. Put 7 halfway between them. For a straight gap, check both sides for diagonal alternatives.",
    is: "Ef tvö skref á ská eru milli 6 og 8 skaltu leita að reit sem snertir báða. Ef aðeins einn kemur til greina fer 7 þar.",
  },
  'sum-blocks': {
    related: 'totals',
    en: "Two cells totaling 4 need 1 and 3. A crossing pair totaling 16 needs 7 and 9. These pairs cannot cross, so check the direction of the clue arrows if you see that conflict.",
    is: "Tveir reitir með summuna 4 þurfa 1 og 3. Tveir með summuna 16 þurfa 7 og 9. Þessi pör geta ekki átt sameiginlegan reit. Athugaðu stefnu örvanna ef þetta gerist.",
  },
  'mini-crossword': {
    related: 'missing',
    en: "For “bank” you might think of money or a river. Get the first crossing letter before committing to one meaning. The shortest clue can have the most possible readings.",
    is: "„Bolli“ getur verið ílát eða mannsnafn. Finndu staf úr þverorði áður en þú ákveður hvaða merking á við. Stysta vísbendingin getur haft margar skýringar.",
  },
  'cryptogram': {
    related: 'code',
    en: "ABBA has matching ends and matching middle letters. NOON fits that pattern but MOON fails at the last letter. Compare repeated positions before guessing vowels.",
    is: "Í ABBA eru ystu stafirnir eins og miðjustafirnir eins. ANNA passar en ANNI stenst ekki á síðasta staf. Berðu saman endurtekningar áður en þú giskar á sérhljóða.",
  },
  'word-hunt': {
    related: 'wordsearch',
    en: "If two tiles have the same letter, choose the one next to the letter you need after it. To spell TREE, make sure the first E touches a second E.",
    is: "Ef sami stafur er á tveimur reitum skaltu athuga hvað tekur við. Til að mynda FELL þarftu að komast frá fyrra L yfir á annað L.",
  },
  'rebus': {
    related: 'movie-emoji',
    en: "Say the layout aloud. The word HEAD printed above HEELS reads as “head over heels”. Try words like inside, under or between before looking for synonyms.",
    is: "Lýstu myndinni upphátt. Ef eitt orð er fyrir neðan annað gæti „undir“ verið hluti af svarinu. Prófaðu líka „yfir“, „í“ og „milli“ áður en þú leitar að samheitum.",
  },
  'letter-box': {
    related: 'ladder',
    en: "A chain like MAP → PEN uses P as a hinge. Before choosing MAP, check that P and E sit on different sides and that PEN reaches a letter you still need.",
    is: "Í keðjunni HÚS → SÓL tengir S orðin. Áður en þú velur HÚS skaltu athuga hvort S og Ó séu á sitt hvorri hliðinni og hvort SÓL nýti ónotaðan staf.",
  },
  'jigsaw': {
    related: 'spot-difference',
    en: "Find a line that runs through several tiles, like a horizon. Match its height across one seam at a time. Leave large areas of a single color until the edges are set.",
    is: "Finndu línu sem liggur yfir marga búta, til dæmis sjóndeildarhring. Láttu hæðina passa við hver samskeyti fyrir sig. Geymdu einlit svæði þar til jaðrarnir eru komnir.",
  },
  'spot-difference': {
    related: 'jigsaw',
    en: "Compare one narrow strip at a time, moving from top to bottom. Then scan just the outlines. A missing edge is easy to overlook when the colors match.",
    is: "Berðu saman mjóar ræmur ofan frá og niður. Skoðaðu svo útlínurnar einar og sér. Það er auðvelt að missa af brún sem vantar þegar litirnir eru eins.",
  },
  'memory-sequence': {
    related: 'pattern-missing',
    en: "Group eight flashes into 3, 3 and 2. For 2 5 8 · 8 5 2 · 1 3, remember a line out and back, then the two corners. Keep both taps on 8.",
    is: "Skiptu átta blikkum í 3, 3 og 2. Fyrir 2 5 8 · 8 5 2 · 1 3 má muna beina línu fram og til baka og svo tvö horn. Mundu að ýta tvisvar á 8.",
  },
  'country-outlines': {
    related: 'flags',
    en: "Ignore the apparent size of the outline. Compare the widest part with the narrowest, then look for an inlet or peninsula you can place on a map.",
    is: "Ekki láta stærð myndarinnar ráða. Berðu breiðasta hlutann saman við þann mjósta og leitaðu svo að flóa eða skaga sem þú þekkir af korti.",
  },
  'movie-emoji': {
    related: 'rebus',
    en: "Try reading the symbols twice, first as words in a title and then as events in a story. After two misses, compare your guess with the word lengths in the English title.",
    is: "Lestu táknin fyrst sem orð í titli og svo sem atburði í sögu. Eftir tvær rangar tilraunir geturðu borið ágiskunina saman við orðalengdir í enska titlinum.",
  },
  'unblock': {
    related: 'sokoban',
    en: "Find the first block in the red block’s way. Count how far it must slide to clear the lane, then free that many spaces at one end of it.",
    is: "Finndu fyrsta kubbinn sem er fyrir rauða kubbnum. Teldu hvað hann þarf að færast langt til að rýma leiðina og losaðu svo jafnmarga reiti við annan enda hans.",
  },
  'color-flow': {
    related: 'pipes',
    en: "An empty corner has just two exits. Unless it holds an endpoint, one path must use both. Leave room for that bend when connecting nearby pairs.",
    is: "Autt horn hefur aðeins tvær útleiðir. Ef þar er enginn endapunktur verður sama leið að nota báðar. Skildu eftir pláss fyrir beygjuna þegar þú tengir næstu pör.",
  },
  'market-rush': {
    related: 'balance',
    en: "Watch how much of your game cash is tied up in each company. Ten shares at $20 use $200. A $3 drop then costs $30, even if the price chart barely moves.",
    is: "Fylgstu með hve mikið af leikpeningunum er bundið í hverju félagi. Tíu hlutir á 20 dollara kosta 200 dollara. Lækki verðið um þrjá dollara taparðu 30.",
  },
  'laser-lab': {
    related: 'putt',
    en: "Trace the beam back from the receiver to the first mirror it could reach. If the beam has to enter from below, reserve that vertical stretch while routing it through the crystals.",
    is: "Rektu geislann frá móttakaranum að næsta spegli. Ef hann þarf að koma að neðan skaltu halda þeirri leið opinni meðan þú finnur leið um kristallana.",
  },
  'rare-answers': {
    related: 'odd-word',
    en: "Use the reading time to think of two valid answers. For a category like fruit, keep apple in reserve while you try a less common answer like quince. Retry if the list rejects it.",
    is: "Nýttu lestrartímann til að finna tvö svör. Ef flokkurinn væri ávextir mætti geyma epli til vara og prófa fyrst fíkju. Reyndu aftur ef svarið finnst ekki á listanum.",
  },
  'water-lab': {
    example: {
      diagram: '8 · 0 · 0',
      en: ['Measure four without markings', 'Your jugs hold 8, 5 and 3 units. Only the largest is full. Each pour must empty a jug or fill another. Can you leave exactly four in the middle jug?', 'Fill the middle jug, then pour from it into the smallest. You have 3 · 2 · 3. Empty the smallest into the largest and move the remaining two into the smallest. Now you have 6 · 0 · 2. Refill the middle jug and use it to top up the smallest. Only one fits, leaving 1 · 4 · 3.'],
      is: ['Mældu fjórar einingar án kvarða', 'Glösin rúma 8, 5 og 3 einingar. Aðeins stærsta glasið er fullt. Í hvert sinn þarftu að tæma eitt glas eða fylla annað. Geturðu skilið eftir nákvæmlega fjórar einingar í miðglasinu?', 'Fylltu miðglasið og helltu úr því í minnsta glasið. Staðan er 3 · 2 · 3. Tæmdu minnsta glasið í það stærsta og helltu tveimur einingum úr miðglasinu í það minnsta. Nú er staðan 6 · 0 · 2. Fylltu miðglasið aftur og fylltu svo minnsta glasið úr því. Þar kemst aðeins ein eining í viðbót og staðan verður 1 · 4 · 3.'],
    },
    related: 'train-sort',
    en: "A pour ends when the source empties or the destination fills. Pour a full five-unit jug into an empty three-unit jug and you have measured two in the original jug.",
    is: "Þú hellir þar til fyrra glasið tæmist eða hitt fyllist. Helltu úr fullu fimm eininga glasi í tómt þriggja eininga glas. Þá sitja nákvæmlega tvær einingar eftir í því fyrra.",
  },
  'robot-program': {
    related: 'parcel-run',
    en: "Split the program at each beacon. If the robot misses the second one, check where the first part actually ends before editing the commands after it.",
    is: "Skiptu forritinu í kafla við hvern vita. Ef vélmennið fer fram hjá öðrum vitanum skaltu kanna hvar fyrsti kaflinn endar áður en þú breytir skipununum sem koma á eftir.",
  },
  'lock-and-key': {
    related: 'portal-route',
    en: "Trace a route to the exit and note the first locked door. Find a path to its key that avoids that door. If another door blocks the key, solve that one first.",
    is: "Rektu leið að útganginum og finndu fyrstu læstu dyrnar. Leitaðu að leið að lyklinum sem liggur ekki um þær dyr. Ef aðrar dyr loka leiðinni að lyklinum þarftu að byrja á þeim.",
  },
  'shape-fit': {
    related: 'tangram',
    en: "Count empty squares in any pocket you are about to seal off. If the smallest remaining piece has three squares, a pocket of two means the last placement must change.",
    is: "Teldu auða reiti í svæði sem þú ert að loka af. Ef minnsti kubburinn sem er eftir tekur þrjá reiti þarftu að breyta síðustu staðsetningu ef aðeins tveir reitir verða eftir.",
  },
  'thermometers': {
    related: 'picture',
    en: "Number the cells from the bulb. Filling cell four commits you to the first three as well. An empty second cell rules out every cell beyond it on that thermometer.",
    is: "Teldu reitina frá kúlunni. Ef fjórði reiturinn er fylltur þurfa fyrstu þrír líka að vera fullir. Sé annar reiturinn auður verða allir á eftir honum auðir á sama mæli.",
  },
  'train-sort': {
    related: 'water-lab',
    en: "Only the rightmost wagon can move. To get at the wagon behind it, park the end wagon on a spare track. Keep the destination free for the wagon you actually want.",
    is: "Aðeins má færa vagninn lengst til hægri. Til að ná næsta vagni skaltu geyma þann ysta á aukabraut. Haltu brautinni sem næsti vagn á að fara á lausri.",
  },
  'food-atlas': {
    related: 'iceland-uncovered',
    en: "Separate ingredients from technique. Rice and fish occur in many dishes. Whether the rice is pressed, fried or cooked in broth can narrow the choices before you spend a point on a clue.",
    is: "Greindu á milli hráefnis og aðferðar. Hrísgrjón og fiskur koma víða fyrir. Eru grjónin pressuð, steikt eða soðin í soði? Það gæti sparað þér stig fyrir aðra vísbendingu.",
  },
  'wild-talents': {
    related: 'fact-or-fox',
    en: "Ask which part of the animal does the work. A clue about detecting movement through water points you toward a different sense than one about seeing prey in the dark.",
    is: "Hvaða líkamshluti gerir dýrinu þetta kleift? Vísbending um að greina hreyfingu í vatni vísar á annað skynfæri en vísbending um að sjá bráð í myrkri.",
  },
  'iceland-uncovered': {
    related: 'country-outlines',
    en: "Look for landscape words inside place names. A name ending in -foss suggests a waterfall, -jökull a glacier and -vík a bay. Use the second part of the clue to distinguish similar places.",
    is: "Skoðaðu síðari lið örnefnisins. Ef tveir fossar koma til greina skaltu leita að vísbendingu um ána, landshlutann eða það sem er í grennd við fossinn áður en þú velur.",
  },
  'game-worlds': {
    related: 'movie-emoji',
    en: "Several games might share a setting. Turn the clue into a verb. Are you building, exploring or trying to escape? Compare that action with what the player does most often in each choice.",
    is: "Margir leikir gerast í svipuðum heimi. Hvaða sögn lýsir vísbendingunni best? Byggirðu, kannarðu umhverfið eða reynirðu að flýja? Berðu það saman við það sem þú gerir oftast í hverjum leik.",
  },
  'space-files': {
    related: 'fact-or-fox',
    en: "Look at what orbits what. A clue about an icy world could fit several objects. If it circles a planet, start by looking for moons among the choices.",
    is: "Hvað gengur á braut um hvað? Ísilagður hnöttur getur verið ýmislegt. Ef hann gengur um reikistjörnu skaltu byrja á að leita að tunglum meðal svaranna.",
  },
  'invention-desk': {
    related: 'fyrst',
    en: "Reconstruct the original problem. A clue about keeping something dry might describe the first use of a material that later became famous for a completely different purpose.",
    is: "Hvaða vanda átti að leysa í upphafi? Vísbending um að halda einhverju þurru gæti lýst fyrstu notum efnis sem varð síðar þekkt fyrir allt annað.",
  },
  'soundcheck': {
    related: 'lag',
    en: "Separate the player’s motion from what vibrates. Pressing a key can set a string, a reed or a column of air in motion. Which of those does the clue describe?",
    is: "Greindu á milli hreyfingar hljóðfæraleikarans og þess sem titrar. Þegar ýtt er á lykil getur strengur, blað eða loftsúla farið af stað. Hverju lýsir vísbendingin?",
  },
  'fact-or-fox': {
    related: 'wild-talents',
    en: "Read each claim as a test. For a sentence containing “every” or “never”, one counterexample is enough to disprove it. Look for that exception before picking the bluff.",
    is: "Prófaðu hverja fullyrðingu fyrir sig. Ef þar stendur „alltaf“ eða „aldrei“ nægir eitt mótdæmi til að hrekja hana. Leitaðu að þeirri undantekningu áður en þú velur lygina.",
  },
  'password-puzzle': {
    related: 'symbol-sum',
    en: "If the two digits must add up to 12 and your clue word is sun, try 5sun7 as part of your invented password. Keep this block together while adjusting the length elsewhere.",
    is: "Ef tölustafirnir tveir eiga að gefa 12 saman og lausnarorðið er sol skaltu prófa 5sol7 sem hluta af tilbúna lykilorðinu. Haltu þessum hluta óbreyttum þegar þú lagar lengdina.",
  },
  'hidden-fleet': {
    related: 'mines',
    en: "Start with the zeros: those rows and columns are all water. The four-square ship needs a row or column with at least 4, so look there next. A row with a single ship square must belong to a vertical ship.",
    is: "Byrjaðu á núllunum: þær raðir og dálkar eru bara sjór. Fjögurra reita skipið þarf röð eða dálk með að minnsta kosti 4, svo skoðaðu þær næst. Ef aðeins einn skipareitur er í röð hlýtur skipið að liggja lóðrétt.",
  },
  'black-box': {
    related: 'code',
    en: "A × means the beam hit an atom, but it may have turned first. Send a second beam from a perpendicular edge to test the suspected intersection. A ↩ means it returned to its entry.",
    is: "Merkið × þýðir að geislinn hitti frumeind en hann gæti hafa beygt fyrst. Prófaðu að senda annan geisla þvert á þann fyrri. Merkið ↩ þýðir að geislinn sneri aftur á upphafsstað.",
  },
  'ink-battle': {
    related: 'corner-tactics',
    en: "Try the same blue formation twice in Sandbox. Spread the opposing ink evenly the first time, then concentrate the same amount on one side. Watch where the first gap opens.",
    is: "Prófaðu sömu uppröðun bláa liðsins tvisvar í frjálsum leik. Dreifðu bleki mótherjans jafnt í fyrra skiptið og safnaðu jafnmiklu bleki öðrum megin í það síðara. Hvar opnast fyrsta skarðið?",
  },
  'corner-tactics': {
    related: 'last-edge',
    en: "Compare Black’s moves after White’s strongest reply. Flipping three discs now can lose a corner next turn. A corner disc cannot be bracketed from both sides, so it stays yours.",
    is: "Berðu leiki svarts saman eftir besta svar hvíts. Þótt þú snúir þremur skífum núna gætirðu misst horn í næsta leik. Ekki er hægt að loka hornskífu inni frá báðum hliðum og því heldurðu henni.",
  },
  'last-edge': {
    related: 'corner-tactics',
    en: "Drawing the third side of an empty box gives your opponent a fourth side to claim. Before taking a box yourself, look for a second box you can close on the extra turn.",
    is: "Ef þú teiknar þriðju hlið kassans getur mótherjinn lokað honum. Áður en þú lokar kassa skaltu athuga hvort þú getir lokað öðrum í aukaleiknum.",
  },
  'parcel-run': {
    related: 'lock-and-key',
    en: "You carry one parcel at a time. Compare the empty rides from delivery A to pickup B and from delivery B to pickup A. Include the trip from the last delivery to the flag.",
    is: "Þú flytur einn pakka í einu. Berðu saman leiðirnar frá afhendingu A að pakka B og frá afhendingu B að pakka A. Teldu líka ferðina frá síðustu afhendingu að fánanum.",
  },
  'odd-word': {
    related: 'tengingar',
    en: "Test every choice against the exact clue. In “things that fly”, a bat fits alongside a gull and a bee. In “birds”, the same bat would be out.",
    is: "Prófaðu hvert orð við nákvæma vísbendingu. Meðal dýra sem fljúga passar leðurblaka með mávi og býflugu. Ef spurt er um fugla dettur leðurblakan út.",
  },
  'shared-letter': {
    related: 'word-trail',
    en: "Compare the shortest two words first. MAP and HAM share A and M. Check those two letters against CAT. Only A survives.",
    is: "Byrjaðu á tveimur stystu orðunum. SÓL og SALUR eiga S og L sameiginlega. Berðu þá stafi saman við HÚS. Aðeins S kemur fyrir í öllum þremur.",
  },
  'compound': {
    related: 'shared-letter',
    en: "Try the same beginning on both endings. RAIN makes RAINCOAT and RAINBOW. A tempting answer like OVER works with COAT but fails the second test.",
    is: "Prófaðu sama upphaf á báða síðari liðina. SNJÓ gefur bæði SNJÓKÚLA og SNJÓKARL. Athugaðu alltaf bæði orðin áður en þú svarar.",
  },
  'word-trail': {
    related: 'scrambles',
    en: "The number tells you where the letter belongs. In T₍3₎ C₍1₎ A₍2₎, start with C, then take A and finish with T. Read by position to get CAT.",
    is: "Talan segir hvar stafurinn á heima. Í L₍3₎ S₍1₎ Ó₍2₎ byrjarðu á S, tekur svo Ó og endar á L. Í réttri röð færðu SÓL.",
  },
  'mirror-grid': {
    related: 'mirror-test',
    en: "Start at the center line and count outwards. A mark in the second square to the left goes in the second square to the right, in the same row.",
    is: "Byrjaðu við miðlínuna og teldu út frá henni. Merki í öðrum reit til vinstri fer í annan reit til hægri í sömu röð.",
  },
  'perimeter': {
    example: {
      diagram: '■ □ ■',
      en: ['Can a larger garden use less fence?', 'The three squares directly below this row are already garden, as are the two black squares. Every exposed edge costs one segment. What happens if you add the empty middle square?', 'The fence shrinks from twelve segments to ten. The new square covers three exposed edges and adds only one at the top. Filling the notch saves two segments even though the garden grows.'],
      is: ['Getur stærri garður þurft styttri girðingu?', 'Svörtu reitirnir og allir þrír reitirnir beint undir þessari röð eru garðurinn þinn. Hver ytri hlið þarf eitt girðingarbil. Hvað gerist ef þú bætir auða miðjureitnum við?', 'Girðingin styttist úr tólf bilum í tíu. Nýi reiturinn hylur þrjár ytri hliðar og bætir aðeins einni við efst. Þú sparar tvö bil þótt garðurinn stækki.'],
    },
    related: 'nurikabe',
    en: "A new square adds four sides but removes two exposed sides for each shared edge. Filling a notch with three neighbors actually shortens the fence by two. Leave rocks outside.",
    is: "Nýr reitur bætir við fjórum hliðum en hver sameiginleg hlið sparar tvær. Með því að fylla skarð sem á þrjá nágranna styttirðu girðinguna um tvö bil. Hafðu steinana utan garðsins.",
  },
  'checker-fix': {
    related: 'sudoku',
    en: "If a row is missing a circle and a triangle, inspect the columns of the gaps. A circle already in one column forces the triangle into that gap.",
    is: "Ef hring og þríhyrning vantar í röð skaltu skoða dálka auðu reitanna. Ef hringur er þegar í öðrum dálkinum verður þríhyrningurinn að fara þar.",
  },
  'pixel-diff': {
    related: 'lights',
    en: "Switching a row and a column flips their intersection twice. It ends where it started. Use that crossing to protect a light that already matches the target.",
    is: "Ef þú breytir bæði röð og dálki skiptir ljósið á mótunum tvisvar um stöðu. Það endar eins og það byrjaði. Nýttu þetta til að varðveita ljós sem er þegar rétt.",
  },
  'prime-sieve': {
    related: 'factor-map',
    en: "Check the closing pair early. After starting with 1, you could finish with 4 because 1 + 4 is prime. Finishing with 8 would make 9, which divides by 3.",
    is: "Athugaðu strax hvaða tölur geta lokað hringnum. Ef þú byrjar á 1 mætti enda á 4 því 1 + 4 er frumtala. Með 8 fengirðu 9 sem er deilanleg með 3.",
  },
  'factor-map': {
    related: 'prime-sieve',
    en: "For a target of 72, try a tile showing 8. Divide 72 by 8 and look for two remaining tiles whose product is 9. A tile showing 5 can be ruled out immediately.",
    is: "Ef markið er 72 skaltu prófa reit með 8. Deildu 72 með 8 og leitaðu að tveimur reitum sem gefa 9 þegar þeir eru margfaldaðir saman. Þú getur strax útilokað 5.",
  },
  'intersection': {
    related: 'signal-range',
    en: "Count horizontal and vertical steps together. Two across and one up costs three. Start with an outpost that only one relay can reach, then use the second relay for the uncovered outposts.",
    is: "Leggðu saman lárétt og lóðrétt skref. Tvö til hliðar og eitt upp gera þrjú. Byrjaðu á húsi sem aðeins ein stöð nær til og veldu svo seinni stöðina út frá húsunum sem eftir eru.",
  },
  'signal-range': {
    related: 'intersection',
    en: "For distance three, mark the squares reachable in one step mentally, then expand twice. Exclude anything you reached earlier. A wall may force a detour even to a nearby square.",
    is: "Ef fjarlægðin er þrjú skaltu finna reiti í einu skrefi, svo tveimur og loks þremur. Slepptu þeim sem þú komst fyrr á. Veggur getur lengt leiðina að nálægum reit.",
  },
  'knight-route': {
    related: 'skak',
    en: "A knight jumps two squares along one axis and one across. With two jumps left, list the squares one jump from the flag. Which of them can you land on now?",
    is: "Riddarinn stekkur tvo reiti í eina átt og einn þvert á hana. Þegar tvö stökk eru eftir skaltu finna reitina sem eru einu stökki frá fánanum. Á hvern þeirra kemstu núna?",
  },
  'rook-route': {
    related: 'bishop-route',
    en: "When the flag is off your row and column, look at the other two corners of the rectangle you form with it. Either could give you a clear two-move route.",
    is: "Ef fáninn er hvorki í þinni röð né dálki skaltu skoða hin tvö horn rétthyrningsins sem þú og fáninn mynda. Um annað þeirra gæti verið greið leið í tveimur leikjum.",
  },
  'bishop-route': {
    related: 'rook-route',
    en: "Trace the diagonals out from the flag until they hit blocks. Where one meets an open diagonal from your bishop, you have a possible turning point.",
    is: "Rektu skálínurnar frá fánanum þar til þær rekast á hindrun. Þar sem ein þeirra sker opna skálínu frá biskupnum geturðu breytt um stefnu.",
  },
  'ice-slide': {
    related: 'maze',
    en: "Sliding across the flag is not enough. Find a wall or board edge immediately beyond it. Approach from the opposite side so that the obstacle stops you on the flag.",
    is: "Það dugar ekki að renna yfir fánann. Finndu vegg eða jaðar borðsins alveg við hann. Komdu úr gagnstæðri átt svo hindrunin stöðvi þig á fánanum.",
  },
  'arrow-trail': {
    related: 'color-hop',
    en: "Read the arrows on the square you leave. A neighbor pointing back at you can be a dead end. Check its other arrows before taking the step.",
    is: "Lestu örvarnar á reitnum sem þú ferð af. Nágrannareitur með ör til baka gæti verið blindgata. Skoðaðu hinar örvarnar á honum áður en þú stígur skrefið.",
  },
  'color-hop': {
    related: 'arrow-trail',
    en: "From blue, compare all neighboring yellow tiles. Discard any with no purple exit unless the yellow tile itself is your goal. Only edge neighbors count.",
    is: "Af bláum reit skaltu skoða gulu reitina sem deila hlið með honum. Slepptu þeim sem liggja ekki að fjólubláum reit nema markið sé á gula reitnum sjálfum.",
  },
  'portal-route': {
    related: 'lock-and-key',
    en: "Before entering A, inspect the other A. Count the steps from that exit to the flag. A portal next to the flag can carry you all the way back across the board.",
    is: "Skoðaðu hitt A áður en þú stígur á A. Teldu skrefin þaðan að fánanum. Hlið við hliðina á fánanum getur flutt þig alla leið yfir á hinn enda borðsins.",
  },
  'ridge-walk': {
    related: 'number-path',
    en: "From height 3 you may step to 2, 3 or 4. To reach 5, look for a connected strip of 4s. Walking sideways at the same height can lead to the only safe climb.",
    is: "Úr hæð 3 máttu fara í 2, 3 eða 4. Til að ná í 5 skaltu leita að samfelldri röð af fjörkum. Stundum þarftu að ganga í sömu hæð áður en þú kemst upp.",
  },
  'turn-test': {
    related: 'mirror-test',
    en: "Follow one distinctive tip. A quarter turn clockwise takes a tip pointing up to the right. Check a second feature to rule out a reflected copy.",
    is: "Fylgdu einum áberandi oddi. Við fjórðung úr snúningi réttsælis færist oddur sem vísar upp til hægri. Skoðaðu annað sérkenni til að útiloka spegilmynd.",
  },
  'mirror-test': {
    related: 'turn-test',
    en: "Imagine folding the page along the line. A point touching the fold stays put. A point two squares away lands two squares beyond it, directly across the line.",
    is: "Ímyndaðu þér að brjóta blaðið eftir línunni. Punktur á brotinu helst kyrr. Punktur tveimur reitum frá brotinu lendir beint á móti, tveimur reitum handan þess.",
  },
  'pattern-missing': {
    related: 'memory-sequence',
    en: "Try the shortest repeating unit first. In A B A A B _ the double A marks a boundary between two copies of A B A. The gap needs A.",
    is: "Prófaðu stystu endurtekninguna fyrst. Í A B A A B _ liggja mörkin milli tveggja eintaka af A B A þar sem tvö A standa saman. Í eyðuna fer A.",
  },
  'symbol-sum': {
    related: 'magic-square',
    en: "If two stars and a circle total 13 and the same two stars alone total 8, subtract the second clue from the first. The circle is 5 and each star is 4.",
    is: "Ef tvær stjörnur og hringur gefa 13 en stjörnurnar tvær gefa 8 skaltu draga seinni summuna frá þeirri fyrri. Hringurinn er 5 og hvor stjarna er 4.",
  },
};
