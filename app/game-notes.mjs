export const gameNotes = {
  'sudoku': {
    example: {
      diagram: "1   2   ·\n4   ·   6\n7   8   ·",
      en: ["Three gaps in a box","Read each group as a row of the same box. The top gap shares a column with a 5 and has a 9 elsewhere in its row. What can you write there?","The box needs 3, 5 and 9. Its column rules out 5 and its row rules out 9, leaving 3. The bottom gap shares that column too, so it must take 9. Put 5 in the center."],
      is: ["Þrjár eyður í kassa","Hver talnahópur er ein röð í sama kassa. Í dálki efstu eyðunnar er 5 og í röðinni er 9 utan kassans. Hvað fer í efstu eyðuna?","Í kassann vantar 3, 5 og 9. Dálkurinn útilokar 5 og röðin útilokar 9. Eftir stendur 3. Neðsta eyðan er í sama dálki og því fer 9 þar. Settu 5 í miðjuna."],
    },
    related: 'futoshiki',
    en: "A row needs 2 and 7. If the first gap has a 7 in its column, put 2 there. Now check the box that gained a 2.",
    is: "Í röð vantar 2 og 7. Ef 7 er þegar í dálki fyrri auða reitsins fer 2 þar. Skoðaðu nú kassann sem fékk tvistinn.",
  },
  'ord': {
    example: {
      diagram: {"en":"C R A N E\n–  ?  –  –  ✓","is":"B R A U Ð\n–  ?  –  –  ✓"},
      en: ["Where can the yellow letter go?","Your guess CRANE is marked as shown. ✓ is the right letter in the right place, ? is in the word but somewhere else, and – is not in the word. Where can R go?","Not second, because it was marked there, and not fifth, which belongs to E. R is first, third or fourth. C, A and N are out, so a good next guess puts R in one of those places and tests new letters."],
      is: ["Hvar getur guli stafurinn verið?","Ágiskunin BRAUÐ fær merkingarnar hér að ofan. ✓ er réttur stafur á réttum stað, ? er í orðinu en annars staðar og – er ekki í orðinu. Hvar getur R verið?","Ekki í öðru sæti, því þar var það merkt með ?, og ekki í fimmta sæti þar sem Ð er. R er því fremst, í þriðja eða fjórða sæti. B, A og U eru úti svo góð næsta ágiskun setur R á einn þessara staða og prófar nýja stafi."],
    },
    related: 'missing',
    en: "If you try a double letter and only one copy gets a color, keep one copy in your next guess. Use the spare space to test a new consonant.",
    is: "Ef þú prófar tvöfaldan staf og aðeins annar þeirra verður grænn eða gulur skaltu halda einum í næstu tilraun. Prófaðu nýjan samhljóða í stað hins.",
  },
  'domino': {
    example: {
      diagram: "▢ ▢  =\n3–3   2–5   5–1",
      en: ["An equal region","A two-square region is marked =, so both squares need the same number of dots. Your dominoes include 3–3, 2–5 and 5–1. What are your options?","Lay the double 3–3 inside the region, or let two dominoes each put one half into it with the same value, such as the 5 from 2–5 and the 5 from 5–1. The double is simpler. The second option only works if the 2 and the 1 also fit their neighbouring regions."],
      is: ["Svæði með jafnaðarmerki","Tveggja reita svæði er merkt = svo báðir reitirnir þurfa jafn marga punkta. Meðal kubbanna eru 3–3, 2–5 og 5–1. Hvaða möguleika hefurðu?","Þú getur lagt tvöfalda kubbinn 3–3 inn í svæðið eða látið tvo kubba leggja hvorn sinn helminginn með sama gildi, til dæmis fimmuna af 2–5 og fimmuna af 5–1. Tvöfaldi kubburinn er einfaldari. Hin leiðin gengur aðeins ef tvisturinn og ásinn passa líka á nágrannasvæðin."],
    },
    related: 'sum-blocks',
    en: "A two-square region needs a total of 5. Before committing a 2–3 domino, check whether its 2 would be more useful across the border in a neighboring region.",
    is: "Tveir reitir eiga saman að gefa 5. Áður en þú leggur 2–3 steininn þar skaltu athuga hvort betra sé að leggja hann yfir mörkin svo tvisturinn nýtist á næsta svæði.",
  },
  'lag': {
    example: {
      diagram: "10 − 2 − 3 = ?",
      en: ["What does a longer clip cost?", "The daily game draws on Deezer’s yearly hit playlists. The first second is free. If you use a longer clip and a title-length hint and make three wrong guesses, how many attempts remain?", "Five. Each hint uses one attempt, just like a guess. You can spend up to four more on hints because the last attempt must be a guess. Replaying the free clip costs nothing."],
      is: ["Hvað kostar lengra hljóðbrot?", "Lag dagsins sækir meðal annars lög af árlegum vinsældalistum Deezer. Fyrsta sekúndan er ókeypis. Ef þú notar tvær vísbendingar til að fá lengra hljóðbrot og lengd titilsins og giskar þrisvar rangt, hve margar tilraunir áttu eftir?", "Fimm. Hver vísbending kostar eina tilraun eins og ágiskun. Þú getur í mesta lagi notað fjórar í viðbót í vísbendingar því í síðustu tilraun þarftu að giska. Þú mátt spila ókeypis brotið aftur án þess að missa tilraun."],
    },
    related: 'soundcheck',
    en: "On the first listen, tap the beat. On the next, listen just for the instrument that starts between beats. A familiar bass entrance can identify the song before the vocals start.",
    is: "Sláðu taktinn við fyrstu hlustun. Hlustaðu svo eftir hljóðfærinu sem kemur inn milli slaga. Stundum þekkirðu lagið á bassanum áður en söngurinn byrjar.",
  },
  'wiki': {
    example: {
      diagram: "Coffee → ? → Brazil",
      en: ["Look for the target first","Today’s race starts at Coffee and the target is Brazil. Before you plan a route through countries or history, what should you check?","Search the links in the Coffee article for Brazil. Brazil is the largest coffee producer, so the article is likely to link to it directly. One click beats any clever route."],
      is: ["Leitaðu fyrst að markinu","Hlaupið byrjar á Coffee og markið er Brazil. Hvað ættirðu að athuga áður en þú skipuleggur leið gegnum lönd eða sögu?","Leitaðu að Brazil í hlekkjum greinarinnar um kaffi. Brasilía framleiðir mest kaffi allra landa svo greinin vísar líklega beint þangað. Einn smellur slær öllum snjöllum leiðum við."],
    },
    related: 'iceland-uncovered',
    en: "Work backwards from the target. For a small town, look for its region or a nearby landmark. A list of towns in that region can save several clicks through national history.",
    is: "Hugsaðu aftur á bak frá markinu. Ef þú leitar að litlum bæ gæti listi yfir byggðarlög í sama landshluta sparað þér marga smelli í gegnum sögu landsins.",
  },
  'skak': {
    example: {
      diagram: {"en":"White: Kg1, Rd1\nBlack: Kg8, pawns f7 g7 h7","is":"Hvítur: Kg1, Hd1\nSvartur: Kg8, peð á f7 g7 h7"},
      en: ["The back rank","White to move. Black’s king sits behind its own three pawns and Black has no other pieces. What is the strongest move?","Rd8 is checkmate. The rook covers the whole back rank, so f8 and h8 are attacked, and the king’s own pawns block f7, g7 and h7. Nothing can capture the rook or step between."],
      is: ["Aftasta reitaröðin","Hvítur á leik. Svarti kóngurinn stendur fyrir aftan sín eigin þrjú peð og svartur hefur enga aðra menn. Hver er sterkasti leikurinn?","Hd8 er mát. Hrókurinn ræður yfir allri aftustu röðinni svo f8 og h8 eru undir árás, og peð kóngsins sjálfs loka f7, g7 og h7. Ekkert getur drepið hrókinn eða borið fyrir."],
    },
    related: 'knight-route',
    en: "Before playing a tempting check, find every square the king could escape to. Then see whether another piece can block the check or capture the attacker. Try the strongest reply on the practice board.",
    is: "Áður en þú skákar skaltu finna alla flóttareiti kóngsins. Getur annar maður farið á milli eða tekið þann sem skákar? Prófaðu sterkasta svarið á æfingaborðinu.",
  },
  'fyrst': {
    example: {
      diagram: {"en":"iPhone  /  Moon landing  /  Titanic  /  Berlin Wall","is":"iPhone  /  Tungllending  /  Titanic  /  Berlínarmúrinn"},
      en: ["Four anchors","Order these from earliest to most recent: the first iPhone goes on sale, the first Moon landing, the Titanic sinks, the Berlin Wall falls.","Titanic (1912), Moon landing (1969), Berlin Wall (1989), iPhone (2007). Dates like these make good anchors. When a round has an event you are unsure of, compare it with the anchors one at a time."],
      is: ["Fjórir fastir punktar","Raðaðu frá því elsta til þess nýjasta: fyrsti iPhone-síminn fer í sölu, fyrsta tungllendingin, Titanic sekkur, Berlínarmúrinn fellur.","Titanic (1912), tungllendingin (1969), Berlínarmúrinn (1989), iPhone (2007). Svona ártöl eru góðir fastir punktar. Ef þú ert óviss um atburð er gott að bera hann saman við þá einn í einu."],
    },
    related: 'invention-desk',
    en: "Arrange the five events from oldest to newest. Pick two you can date and use them as boundaries. For each remaining event, ask whether it happened before both, between them or after both.",
    is: "Raðaðu atburðunum fimm frá þeim elsta til þess nýjasta. Veldu tvo sem þú getur tímasett. Gerðist hver hinna á undan báðum, á milli þeirra eða á eftir báðum?",
  },
  'tengingar': {
    example: {
      diagram: {"en":"MARS  VENUS  SATURN  SNICKERS","is":"LÓA  SPÓI  KRÍA  STARI"},
      en: ["One word, two groups","You see MARS, VENUS, SATURN and SNICKERS among the sixteen words. Mars is a planet and a chocolate bar. How do you decide where it goes?","Look for more chocolate bars, such as TWIX and BOUNTY. If there are three besides Mars, it completes that group, and the planets need a different fourth word, such as JUPITER."],
      is: ["Eitt orð, tveir hópar","Meðal orðanna sextán eru LÓA, SPÓI, KRÍA og STARI. Lóa er bæði fugl og kvenmannsnafn. Hvernig ákveðurðu hvar hún á heima?","Leitaðu að fleiri nöfnum, til dæmis ANNA, EDDA og SIGGA. Ef þau eru þrjú auk Lóu fullkomnar hún nafnahópinn og fuglarnir þurfa annað fjórða orð, eins og LUNDI."],
    },
    related: 'odd-word',
    en: "Suppose you see bass, drum, flute and harp. Bass could be a fish too. Before submitting the instruments, look for three other fish and a fifth instrument.",
    is: "Ef þú sérð mús, skjá, lyklaborð og prentara gæti músin líka tilheyrt dýrahópi. Leitaðu að þremur öðrum dýrum og fimmta tölvuhlutnum áður en þú velur.",
  },
  'tolur': {
    example: {
      diagram: "100  25  7  3  2  1   →   357",
      en: ["Build the hundreds first","Use some of the six numbers to make exactly 357. Each number can be used once.","3 × 100 = 300 and 25 × 2 = 50 give 350. Add 7 to reach 357. The 1 is left over, which is allowed. Splitting the target into hundreds and a remainder usually shows which tiles to pair."],
      is: ["Byrjaðu á hundruðunum","Notaðu einhverjar af tölunum sex til að fá nákvæmlega 357. Hverja tölu má nota einu sinni.","3 × 100 = 300 og 25 × 2 = 50 gera 350. Bættu við 7 og þú færð 357. Ásinn er afgangs og það er í lagi. Þegar markinu er skipt í hundruð og afgang sést oft hvaða tölur eiga saman."],
    },
    related: 'factor-map',
    en: "For a target of 198, look for ways to make 200 and 2 with separate tiles. For example, 25 × 8 − (5 − 3) leaves two tiles unused.",
    is: "Ef markið er 198 skaltu reyna að búa til 200 og 2 úr ólíkum tölum. Með 25 × 8 − (5 − 3) áttu enn tvær tölur eftir.",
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
    example: {
      diagram: "A1  B1  A2",
      en: ["One tap in the corner","Only three lights are on. They form an L in the upper left corner. Columns are letters and rows are numbers. Which tap turns them all off?","Tap A1. It flips itself, B1 to the right and A2 below. It has no neighbors above or to the left. B2 is diagonal, so it stays off."],
      is: ["Ein ýting í horninu","Aðeins þrjú ljós loga. Þau mynda L efst til vinstri. Dálkar eru merktir með bókstöfum og raðir með tölum. Hvar slekkurðu á öllum þremur í einu?","Ýttu á A1. Þá breytast A1, B1 til hægri og A2 fyrir neðan. Enginn reitur er fyrir ofan eða vinstra megin. B2 er á ská svo þar kviknar ekkert ljós."],
    },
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
    example: {
      diagram: " 1   2   3   4\n 5   6   7   8\n 9  10   □  12\n13  14  11  15",
      en: ["The last two slides", "Put 1 to 15 in order with the gap at the bottom right. Which two tiles should you move, and in what order?", "Slide 11 up into the gap. The gap is now just left of 15. Slide 15 left to finish. Moving 12 first would put a correct tile out of place."],
      is: ["Síðustu tvær færslurnar", "Raðaðu tölunum frá 1 til 15 með auðan reit neðst til hægri. Hvaða tvær flísar færirðu og í hvaða röð?", "Renndu 11 upp í eyðuna. Auði reiturinn er nú vinstra megin við 15. Renndu 15 til vinstri til að klára. Ef þú byrjar á 12 færirðu flís úr réttri stöðu."],
    },
    related: 'unblock',
    en: "To move a tile left, bring the gap to its left side first. After the slide, circle the gap around the tile using the row above or below so you can slide it left again.",
    is: "Til að færa flís til vinstri þarftu fyrst autt pláss vinstra megin við hana. Færðu auða reitinn svo í kringum flísina um næstu röð til að geta endurtekið leikinn.",
  },
  'maze': {
    example: {
      diagram: "A → 4 + 6 + 3     B → 7 + 2",
      en: ["The longer first stretch","Two corridors lead to the same junction. The numbers show the lengths of the straight stretches between turns. Which route gets you there in fewer moves?","A starts with just four steps but takes thirteen in all. B starts with seven and takes nine in all. Since the rest of the trip is identical, B saves four moves."],
      is: ["Lengri fyrsti kaflinn","Tveir gangar liggja að sömu vegamótum. Tölurnar sýna fjölda skrefa milli beygja. Hvor leiðin tekur færri skref?","Á leið A eru aðeins fjögur skref að fyrstu beygju en alls þrettán skref. Leið B byrjar á sjö skrefum en þar eru aðeins níu alls. Eftir vegamótin er leiðin sú sama svo B sparar fjögur skref."],
    },
    related: 'ice-slide',
    en: "Trace back from the flag to the first fork before moving. If the flag sits at the end of a long corridor, you only need to compare routes to that fork.",
    is: "Rektu leiðina frá fánanum að fyrstu vegamótum áður en þú ferð af stað. Ef fáninn er innst á löngum gangi nægir að bera saman leiðir að vegamótunum.",
  },
  'pegs': {
    example: {
      diagram: "●  ●  ○  ●  ○",
      en: ["Two jumps to finish","The five holes are numbered from left to right. All other holes are empty. Can the leftmost peg make both jumps?","Jump from 1 over 2 into 3. Removing peg 2 leaves pegs on 3 and 4. Jump from 3 over 4 into 5. One peg remains, in the last hole."],
      is: ["Tvö stökk til sigurs","Götin fimm eru tölusett frá vinstri. Öll önnur göt eru auð. Getur pinninn lengst til vinstri stokkið bæði stökkin?","Stökktu úr 1 yfir 2 í 3. Þegar pinninn í 2 er tekinn burt standa pinnar í 3 og 4. Stökktu úr 3 yfir 4 í 5. Þá er einn pinni eftir í síðasta gatinu."],
    },
    related: 'sokoban',
    en: "Plan the last jump first. Two pegs must stand side by side with a free landing beyond them. Leaving the last two in opposite corners makes the finish impossible.",
    is: "Hugsaðu fyrst um síðasta stökkið. Þá þurfa tveir pinnar að standa hlið við hlið með lausu plássi handan við þá. Ef þeir enda í sitt hvoru horninu er engin leið að klára.",
  },
  'scrambles': {
    example: {
      diagram: {"en":"N  A  R  I  T","is":"L  Ó  T  L  S"},
      en: ["Two answers in the same letters","The clue is “travels on rails”. You found a word meaning a complaint, RANT, but one letter is left over. Which pair should stay together at the start?","Keep TR together. The remaining A, I and N give TRAIN. Checking both the clue and the letter count keeps a familiar shorter word from leading you astray."],
      is: ["Byrjaðu á tveimur stöfum","Vísbendingin er „sæti með baki“. Hvaða tveir stafir gætu staðið saman í lok orðsins?","Geymdu bæði L aftast. Þá eru S, T og Ó eftir. Settu ST fremst og Ó í miðjuna til að fá STÓLL."],
    },
    related: 'word-trail',
    en: "Try grouping letters that often travel together. With T, H, G, I and L, hold GHT at the end and swap the two remaining letters to make LIGHT.",
    is: "Leitaðu að stöfum sem fara oft saman. Ef þú færð R, U, A, T og S skaltu prófa ST fremst og UR aftast. Með A í miðjunni færðu STAUR.",
  },
  'missing': {
    example: {
      diagram: {"en":"S  _  E  _  L","is":"S  _  Ó  _  I"},
      en: ["Read the clue twice","The clue is “a hard covering on the beach”. Which two letters are missing, in order? Try reading the final three letters together.","H and L give SHELL. Start with the ending ELL, then test the opening sound SH against the beach clue. Fill only the two gaps."],
      is: ["Lestu vísbendinguna aftur","Vísbendingin er „þar sem börn læra“. Hvaða tvo stafi vantar í réttri röð? Prófaðu að lesa orðið upphátt með mismunandi upphafsstöfum.","K og L gefa SKÓLI. Prófaðu SK fremst og lestu svo endann ÓLI. Settu aðeins stafina tvo sem vantar í eyðurnar."],
    },
    related: 'mini-crossword',
    en: "For a clue like “part of a tree” and B _ R _, try BARK. If the clue changes to “animal with feathers”, the very same gaps give BIRD. Read the clue again before submitting.",
    is: "Með B _ R _ og vísbendingunni „húsgagn“ passar BORÐ. Ef vísbendingin er „ung manneskja“ passar BARN í sömu eyður. Lestu vísbendinguna aftur áður en þú svarar.",
  },
  'ladder': {
    example: {
      diagram: {"en":"COLD → ____ → ____ → WARD","is":"SÓL → ___ → ___ → MÁT"},
      en: ["Work from both ends","Each step changes one letter. Fill the gaps using CARD, CORD, CORE and CARE. Which word can reach the target in a single step?","CARD is one change from WARD. CORD links COLD to CARD. Read the finished chain backwards to check every move, WARD → CARD → CORD → COLD."],
      is: ["Vinna frá báðum endum","Í hverju skrefi breytist einn stafur. Veldu úr SÁL, MÁL, SÁR og BÁL. Hvaða orð er aðeins einni breytingu frá markinu?","MÁL verður að MÁT þegar L breytist í T. Frá SÓL kemstu í SÁL og þaðan í MÁL. Leiðin er SÓL → SÁL → MÁL → MÁT."],
    },
    related: 'scrambles',
    en: "Count the positions that differ. CAT and DOG differ in three places, so you need at least three changes. CAT → COT → DOT → DOG reaches that limit.",
    is: "Teldu sætin þar sem stafirnir eru ólíkir. HÚS og MÚR eru ólík í tveimur sætum. HÚS → MÚS → MÚR sýnir að tvær breytingar duga.",
  },
  'totals': {
    example: {
      diagram: "□ + □ + □ = 6",
      en: ["A row with only one set of digits","Use three different digits from 1 to 9. If the first column already contains 1 and 3 outside this row, what must go in the first square?","The smallest possible sum is 1 + 2 + 3. Replacing any digit with a larger unused digit would exceed 6. The first column rules out 1 and 3, so start with 2."],
      is: ["Aðeins þrjár tölur koma til greina","Notaðu þrjá ólíka tölustafi frá 1 til 9. Ef 1 og 3 eru þegar í fyrsta dálki utan þessarar raðar, hvað fer í fyrsta reitinn?","Minnsta mögulega summan er 1 + 2 + 3. Ef einni tölu er skipt út fyrir stærri ónotaða tölu fer summan yfir 6. Fyrsti dálkurinn útilokar 1 og 3 svo byrjaðu á 2."],
    },
    related: 'sum-blocks',
    en: "A row totaling 12 already contains 3 and 5. The last cell must be 4. If you used 4 elsewhere, revisit that choice because each digit from 1 to 9 appears just once.",
    is: "Í röð með summuna 12 eru þegar 3 og 5. Síðasta talan verður að vera 4. Hafirðu sett 4 annars staðar skaltu skoða þá ákvörðun aftur því hver tala frá 1 til 9 kemur aðeins einu sinni fyrir.",
  },
  'balance': {
    example: {
      diagram: "51 + 19   /   43 + 11",
      en: ["Fix a small imbalance","The left side totals 70 and the right side 54. Swap one tile from each side to balance them. What difference should you look for?","The gap is 16. Each side needs to change by 8, so trade 51 for 43. You get 43 + 19 on the left and 51 + 11 on the right. Both total 62."],
      is: ["Jafnaðu muninn","Vinstra megin er summan 70 og hægra megin 54. Víxlaðu tveimur tölum til að jafna summurnar. Hve miklu þarf að muna á tölunum?","Munurinn er 16. Hvor summa þarf að breytast um 8 svo víxlaðu 51 og 43. Þá færðu 43 + 19 vinstra megin og 51 + 11 hægra megin. Báðar summurnar eru 62."],
    },
    related: 'tolur',
    en: "Add both sides before moving anything. With 8, 7, 5 and 4 the total is 24, so aim for 12 on one side. Pairing 8 with 4 leaves exactly 12 on the other.",
    is: "Leggðu allar tölurnar saman áður en þú færir þær. Tölurnar 8, 7, 5 og 4 gefa 24. Þá viltu fá 12 öðrum megin. Með 8 og 4 saman verða nákvæmlega 12 eftir.",
  },
  'binary': {
    example: {
      diagram: "0  1  0  □  0  □",
      en: ["Count before looking for pairs","A six-square row needs three zeros and three ones. Both gaps are still open. Can you fill them without looking at the columns?","There are already three zeros, so the gaps must both be ones. Check that 010101 does not repeat a finished row. If it does, an earlier entry needs another look."],
      is: ["Teldu áður en þú leitar að pörum","Í sex reita röð þurfa að vera þrjú núll og þrír ásar. Geturðu fyllt báðar eyðurnar án þess að skoða dálkana?","Það eru þegar þrjú núll svo í báðar eyðurnar fara ásar. Athugaðu hvort 010101 sé þegar fullgerð röð annars staðar. Ef svo er þarftu að skoða fyrri færslur aftur."],
    },
    related: 'checker-fix',
    en: "Look for a gap between matching digits. In 1 _ 1 the middle has to be 0 to avoid three ones in a row. Check vertically for another pair around that new zero.",
    is: "Leitaðu að bili milli eins talna. Í 1 _ 1 verður miðjan að vera 0 svo þrír ásar lendi ekki saman. Athugaðu hvort nýja núllið hjálpi í dálkinum líka.",
  },
  'mines': {
    example: {
      diagram: "A  B  C",
      en: ["Two clues, one certain mine","A 1 touches only A and B among the covered squares. A nearby 2 touches only A, B and C. Where can you put a flag without guessing?","A and B account for exactly one mine between them. The 2 needs one more, and C is the only extra square it touches. Flag C. Leave A and B covered for now."],
      is: ["Tvær vísbendingar og ein örugg mína","Af lokuðum reitum snertir ás aðeins A og B. Nálægur tvistur snertir aðeins A, B og C. Hvar geturðu sett flagg án þess að giska?","Í A og B er samtals ein mína. Tvisturinn þarf eina í viðbót og C er eini aukareiturinn sem hann snertir. Settu flagg á C en láttu A og B bíða."],
    },
    related: 'hidden-fleet',
    en: "A 1 touches only two covered squares. If a neighboring 1 touches those same two and one extra, that extra square is safe. Both clues count the same mine.",
    is: "Ás liggur að aðeins tveimur huldum reitum. Ef næsti ás liggur að sömu tveimur og einum í viðbót er óhætt að opna aukareitinn. Báðir ásarnir telja sömu sprengjuna.",
  },
  'queens': {
    example: {
      diagram: "B2 → E5  /  E6",
      en: ["Check the diagonal","Letters mark columns and numbers mark rows. With a queen on B2, which square in column E is safe from that queen, E5 or E6?","B to E is three columns. Row 2 to row 5 is also three steps, so E5 is on the diagonal. E6 is four rows away and safe from B2. Check the other queens before placing one there."],
      is: ["Athugaðu skálínuna","Bókstafir tákna dálka og tölur tákna raðir. Drottning stendur á B2. Hvor reiturinn er óhultur fyrir henni, E5 eða E6?","Frá B til E eru þrír dálkar. Frá röð 2 í röð 5 eru líka þrjú skref svo E5 er á skálínunni. E6 er fjórum röðum frá B2 og því óhultur fyrir þessari drottningu. Athugaðu líka hinar drottningarnar."],
    },
    related: 'bishop-route',
    en: "Trace both diagonals after placing a queen. A square two rows down and two columns over is still under attack, even if the row and column are empty.",
    is: "Rektu báðar skálínurnar eftir að þú setur niður drottningu. Reitur tveimur röðum neðar og tveimur dálkum til hliðar er enn í skotlínu þótt röðin og dálkurinn séu auðir.",
  },
  'bridges': {
    example: {
      diagram: "A ← 3 → B",
      en: ["One bridge is certain on each side","An island marked 3 can see only A and B. No pair can have more than two bridges. What can you draw before choosing which side gets the double bridge?","Draw one to A and one to B. Leaving either side empty would require three on the other. If A can accept just one, the last bridge must go to B."],
      is: ["Ein brú í hvora átt","Eyja merkt 3 sér aðeins A og B. Milli tveggja eyja mega mest vera tvær brýr. Hvað geturðu teiknað áður en þú veist hvoru megin tvöfalda brúin á að vera?","Teiknaðu eina brú að A og aðra að B. Ef önnur hliðin væri auð þyrftu þrjár brýr að liggja í hina áttina. Geti A aðeins tekið við einni brú fer síðasta brúin að B."],
    },
    related: 'slitherlink',
    en: "Two islands marked 1 could finish each other with a single bridge. If any other islands remain, that would cut the pair off from the network. Look in another direction.",
    is: "Tvær eyjar merktar 1 gætu tengst með einni brú. Ef fleiri eyjar eru á borðinu myndi það einangra þessar tvær. Leitaðu að leið í aðra átt.",
  },
  'pipes': {
    example: {
      diagram: {"en":"top edge:  ═","is":"efsti jaðar:  ═"},
      en: ["A straight pipe on the edge","A straight pipe sits on the top edge of the board, away from the corners. Which way must it point?","Sideways, along the edge. Pointing up and down would open one end towards the outside, where the water would leak out."],
      is: ["Bein pípa við jaðarinn","Bein pípa er á efsta jaðri borðsins, ekki í horni. Hvernig þarf hún að snúa?","Á hlið, meðfram jaðrinum. Ef hún sneri upp og niður opnaðist annar endinn út fyrir borðið og vatnið læki þar út."],
    },
    related: 'color-flow',
    en: "A bend in a corner has just one safe orientation. Turn both openings inward, then check what the two adjacent pipes must connect to.",
    is: "Hornbeygja í horni borðsins getur aðeins snúið á einn veg. Snúðu báðum opum inn á borðið og skoðaðu hvaða tengingar nágrannar hennar þurfa.",
  },
  'sokoban': {
    example: {
      diagram: "# # # # #\n# · ▣ @ #\n# · · · #\n# # # # #",
      en: ["Never into a corner","You stand at @ to the right of the crate. There is no goal in the top-left corner. What happens if you push the crate left?","It lands in a corner where two walls meet. To push it out again you would have to stand inside a wall, so the puzzle can no longer be solved. Only push a crate into a corner that holds a goal."],
      is: ["Aldrei út í horn","Þú stendur á @ hægra megin við kassann. Ekkert mark er í efra vinstra horninu. Hvað gerist ef þú ýtir kassanum til vinstri?","Hann lendir í horni þar sem tveir veggir mætast. Til að ýta honum út aftur þyrftirðu að standa inni í vegg, svo ekki er lengur hægt að leysa þrautina. Ýttu kassa aðeins út í horn ef mark er þar."],
    },
    related: 'unblock',
    en: "Before pushing a crate against a wall, check for a goal along that wall. You can slide the crate alongside it, but you can never stand behind the wall to push it back.",
    is: "Áður en þú ýtir kassa upp að vegg skaltu leita að marki við sama vegg. Þú getur ýtt kassanum meðfram veggnum en kemst aldrei bak við hann til að ýta honum frá.",
  },
  'tangram': {
    example: {
      diagram: "◺ + ◹ = ▢",
      en: ["Two triangles, one square","A square gap is left in the silhouette and you have no square piece, only two small matching triangles. Can they fill it?","Yes. Two identical right-angled triangles joined along their longest side make a square. Joined along a shorter side they make a larger triangle or a parallelogram instead."],
      is: ["Tveir þríhyrningar, einn ferningur","Ferningslaga gat er eftir í myndinni og þú átt engan ferning, aðeins tvo eins litla þríhyrninga. Geta þeir fyllt það?","Já. Tveir eins rétthyrndir þríhyrningar sem mætast á lengstu hliðinni mynda ferning. Ef þeir mætast á styttri hlið mynda þeir í staðinn stærri þríhyrning eða samsíðung."],
    },
    related: 'shape-fit',
    en: "Find the narrowest point of the silhouette. Compare the tips of your pieces there first. A matching angle can still leave a sliver of space that no piece fills.",
    is: "Finndu mjósta odd útlínunnar. Prófaðu horn bitanna þar fyrst. Þótt hornið passi getur mjó ræma orðið eftir sem enginn biti fyllir.",
  },
  'wordsearch': {
    example: {
      diagram: {"en":"C A T S\nO R E D\nW I N G\nL A M P","is":"H U N D\nE F L A\nS Ó L T\nT R É S"},
      en: ["Read the columns too","Find OWL in the grid.","Read the first column from the top: C, O, W, L. OWL starts at the second letter and runs down. When a word is missing from the rows, scan the columns and both diagonals before reading backwards."],
      is: ["Lestu dálkana líka","Finndu HEST í töflunni.","Lestu fyrsta dálkinn ofan frá: H, E, S, T. Ef orð finnst ekki í röðunum skaltu skoða dálkana og báðar skálínurnar áður en þú lest afturábak."],
    },
    related: 'word-hunt',
    en: "For a word like QUIET, find Q and look for a neighboring U. Keep going in that same direction to test I, E and T.",
    is: "Ef þú leitar að ÞOKA skaltu finna Þ og leita að O við hliðina. Haltu áfram í sömu átt og athugaðu hvort K og A komi á eftir.",
  },
  'flags': {
    example: {
      diagram: {"en":"white over red   /   red over white","is":"hvítt yfir rauðu   /   rautt yfir hvítu"},
      en: ["Same colours, different order","Two flags have one red and one white horizontal stripe. Which one is Poland?","White over red is Poland. Red over white is Indonesia, and Monaco uses the same colours in the same order. When two flags share colours, the order of the stripes decides."],
      is: ["Sömu litir, önnur röð","Tveir fánar hafa eina rauða og eina hvíta lárétta rönd. Hvor er fáni Póllands?","Hvítt yfir rauðu er Pólland. Rautt yfir hvítu er Indónesía og Mónakó notar sömu liti í sömu röð. Þegar fánar deila litum ræður röð randanna."],
    },
    related: 'country-outlines',
    en: "Read stripes from the pole outward. Ireland and Côte d’Ivoire both have white in the middle. Green comes first for Ireland and orange comes first for Côte d’Ivoire.",
    is: "Lestu rendurnar frá stönginni. Írland og Fílabeinsströndin eru bæði með hvítt í miðjunni. Grænt er næst stönginni á írska fánanum en appelsínugult á fána Fílabeinsstrandarinnar.",
  },
  'slitherlink': {
    example: {
      diagram: "3 ·\n· ·",
      en: ["A 3 in the corner","A 3 sits in the top-left corner of the board. Which of its sides must the loop use?","Both outer sides. The corner dot has only those two edges, so the loop either turns there using both or avoids the dot completely. Avoiding it leaves the 3 with only two possible sides."],
      is: ["Þristur í horni","Þristur er í efra vinstra horni borðsins. Hvaða hliðar hans þarf lykkjan að nota?","Báðar ytri hliðarnar. Hornpunkturinn hefur aðeins þessar tvær línur, svo lykkjan annaðhvort beygir þar og notar báðar eða sneiðir alveg hjá punktinum. Ef hún sneiðir hjá honum hefur þristurinn aðeins tvær hliðar eftir."],
    },
    related: 'bridges',
    en: "Where a 3 shares a side with a 0, that side must stay empty. Draw the other three sides of the 3. Check the two bends before extending either end.",
    is: "Þar sem 3 og 0 eiga sameiginlega hlið verður hún að vera auð. Teiknaðu hinar þrjár hliðar þristins. Skoðaðu báðar beygjurnar áður en þú lengir línuna.",
  },
  'nurikabe': {
    example: {
      diagram: "2  ?  3",
      en: ["Between two clues","A 2 and a 3 are in the same row with one empty square between them. Is that square land or sea?","Sea. As land it would touch both numbers and join their islands, but each island may contain only one clue."],
      is: ["Milli tveggja vísbendinga","Tvistur og þristur eru í sömu röð með einn auðan reit á milli. Er sá reitur land eða sjór?","Sjór. Sem land snerti hann báðar tölurnar og tengdi eyjarnar saman, en hver eyja má aðeins hafa eina vísbendingu."],
    },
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
    example: {
      diagram: "·  ·  ·    → 2",
      en: ["Two tents in three squares","A row needs two tents and has exactly three free squares next to each other, all beside trees. Where do the tents go?","In the outer two squares. Tents cannot touch, so the middle square would block both of the others."],
      is: ["Tvö tjöld í þremur reitum","Röð á að hafa tvö tjöld og í henni eru nákvæmlega þrír lausir reitir hlið við hlið, allir við tré. Hvar fara tjöldin?","Í ystu reitina tvo. Tjöld mega ekki snertast svo tjald í miðjunni útilokaði báða hina reitina."],
    },
    related: 'starbattle',
    en: "A tree in the top left corner has two possible neighbors. If the top row calls for zero tents, its tent must go directly below it.",
    is: "Tré efst í vinstra horni á tvo mögulega nágranna. Ef engin tjöld eiga að vera í efstu röð verður tjaldið að standa beint undir trénu.",
  },
  'starbattle': {
    example: {
      diagram: "▢ ▢ ▢",
      en: ["A narrow region","A region is three squares in a row and needs two stars. Where do they go?","At both ends. A star in the middle square would touch both other squares, leaving no room for the second star."],
      is: ["Mjótt svæði","Svæði er þrír reitir í beinni röð og þarf tvær stjörnur. Hvar fara þær?","Á báða enda. Stjarna í miðreitnum snerti báða hina reitina og þá kæmist önnur stjarnan ekki fyrir."],
    },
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
    example: {
      diagram: "B < A > C",
      en: ["Larger than two","In a 1–4 puzzle, A is larger than both its neighbours B and C, which are in the same row. What can A be?","Only 3 or 4. B and C share a row, so they are different numbers, and both are smaller than A. The smallest A that fits two different smaller numbers is 3."],
      is: ["Stærri en tvær","Í þraut með tölunum 1–4 er A stærri en bæði B og C sem eru í sömu röð. Hvað getur A verið?","Aðeins 3 eða 4. B og C eru í sömu röð og því ólíkar tölur, og báðar minni en A. Minnsta A sem rúmar tvær ólíkar minni tölur er 3."],
    },
    related: 'skyscrapers',
    en: "In a chain A < B < C using 1 to 4, B can only be 2 or 3. If its column already has a 2, you know B and C immediately.",
    is: "Í keðjunni A < B < C með tölunum 1 til 4 getur B aðeins verið 2 eða 3. Ef 2 er þegar í dálki B veistu strax bæði B og C.",
  },
  'magic-square': {
    example: {
      diagram: "?  ·  ·\n·  5  ·\n·  ·  ·",
      en: ["Where does the 1 go?","The center of a 1–9 magic square is always 5. Can the 1 go in a corner?","No. A corner lies on a row, a column and a diagonal. The diagonal would be 1, 5 and 9, leaving the row and the column each needing two numbers that add to 14. Only 6 and 8 do, so the 1 goes in the middle of an edge."],
      is: ["Hvar fer ásinn?","Miðjan í töfraferningi með 1–9 er alltaf 5. Getur ásinn farið í horn?","Nei. Horn er í röð, dálki og skálínu. Skálínan yrði 1, 5 og 9 og þá þyrftu bæði röðin og dálkurinn tvær tölur sem gera saman 14. Aðeins 6 og 8 gera það, svo ásinn fer í miðju hliðar."],
    },
    related: 'symbol-sum',
    en: "The four lines through the center total 60. Together they count all nine digits once, plus the center three extra times. Subtract 45 and divide by three to find the center.",
    is: "Línurnar fjórar um miðjuna gefa samtals 60. Þar eru allar níu tölurnar taldar einu sinni og miðjan þrisvar í viðbót. Dragðu 45 frá og deildu með þremur til að finna miðjuna.",
  },
  'number-path': {
    example: {
      diagram: "10  ·\n 4  ?\n12  ·",
      en: ["A blocked middle","10 and 12 are in the left column with one square between them, and that square already holds 4. Where does 11 go?","Directly right of the 4. Only three squares touch both 10 and 12: the one between them and its two side neighbours. The middle is taken and the left side is off the board."],
      is: ["Miðjan er upptekin","10 og 12 eru í vinstri dálkinum með einn reit á milli og í honum er 4. Hvar fer 11?","Beint hægra megin við fjarkann. Aðeins þrír reitir snerta bæði 10 og 12: reiturinn á milli þeirra og hliðarreitir hans tveir. Miðjan er upptekin og vinstra megin er utan borðsins."],
    },
    related: 'knight-route',
    en: "If 6 and 8 are two diagonal steps apart, only one square touches both. Put 7 halfway between them. For a straight gap, check both sides for diagonal alternatives.",
    is: "Ef tvö skref á ská eru milli 6 og 8 skaltu leita að reit sem snertir báða. Ef aðeins einn kemur til greina fer 7 þar.",
  },
  'sum-blocks': {
    example: {
      diagram: "24 →  ▢ ▢ ▢",
      en: ["A total with one answer","A run of three cells adds up to 24. Which digits does it use?","7, 8 and 9. They are the three largest digits and add up to exactly 24. Repeats aren’t allowed, so no other set works. Only their order is left to find."],
      is: ["Summa með eitt svar","Þrír reitir í röð eiga að gera samtals 24. Hvaða tölustafi notar röðin?","7, 8 og 9. Það eru þrír stærstu tölustafirnir og summa þeirra er nákvæmlega 24. Endurtekningar eru bannaðar svo ekkert annað sett gengur. Aðeins röðin er eftir."],
    },
    related: 'totals',
    en: "Two cells totaling 4 need 1 and 3. A crossing pair totaling 16 needs 7 and 9. These pairs cannot cross, so check the direction of the clue arrows if you see that conflict.",
    is: "Tveir reitir með summuna 4 þurfa 1 og 3. Tveir með summuna 16 þurfa 7 og 9. Þessi pör geta ekki átt sameiginlegan reit. Athugaðu stefnu örvanna ef þetta gerist.",
  },
  'mini-crossword': {
    example: {
      diagram: {"en":"_  I  _","is":"_  _  F  _"},
      en: ["Let the crossing help","The across clue is “What we breathe” (3 letters). The down word that crosses it gives you I in the middle. What is the answer?","AIR. The crossing letter rules out answers like GAS. When a clue feels open, fill one crossing word first and read the clue again with the letter in place."],
      is: ["Láttu krossorðið hjálpa","Lárétta vísbendingin er „Það sem við öndum að okkur“ (4 stafir). Lóðrétta orðið sem sker það gefur F sem þriðja staf. Hvert er svarið?","LOFT. Stafurinn úr krossorðinu útilokar önnur svör. Ef vísbending er óljós skaltu fylla í eitt krossorð fyrst og lesa vísbendinguna aftur með stafinn á sínum stað."],
    },
    related: 'missing',
    en: "For “bank” you might think of money or a river. Get the first crossing letter before committing to one meaning. The shortest clue can have the most possible readings.",
    is: "„Bolli“ getur verið ílát eða mannsnafn. Finndu staf úr þverorði áður en þú ákveður hvaða merking á við. Stysta vísbendingin getur haft margar skýringar.",
  },
  'cryptogram': {
    example: {
      diagram: "Q  …  Q",
      en: ["One-letter words","The cipher letter Q appears twice as a word on its own. Which letters could it stand for?","In English almost always A or I. Try both and see which one turns the nearby words into something readable."],
      is: ["Eins stafs orð","Dulstafurinn Q kemur tvisvar fyrir sem stakt orð. Fyrir hvaða stafi gæti hann staðið?","Í íslensku oftast Á eða Í. Prófaðu báða og sjáðu hvor gerir orðin í kring læsileg."],
    },
    related: 'code',
    en: "ABBA has matching ends and matching middle letters. NOON fits that pattern but MOON fails at the last letter. Compare repeated positions before guessing vowels.",
    is: "Í ABBA eru ystu stafirnir eins og miðjustafirnir eins. ANNA passar en ANNI stenst ekki á síðasta staf. Berðu saman endurtekningar áður en þú giskar á sérhljóða.",
  },
  'word-hunt': {
    example: {
      diagram: {"en":"C A T\nO R E\nD S P","is":"K A S\nR Ó T\nL U M"},
      en: ["Diagonals count","Can you spell CART on this grid?","Yes. C to A along the top, down to R, then diagonally up to T. Diagonal steps are allowed and no tile is used twice."],
      is: ["Skálínur gilda","Geturðu myndað SÓL í þessari töflu?","Já. Frá S á ská niður í Ó og aftur á ská niður í L. Skáhallir leikir eru leyfðir og enginn reitur er notaður tvisvar."],
    },
    related: 'wordsearch',
    en: "If two tiles have the same letter, choose the one next to the letter you need after it. To spell TREE, make sure the first E touches a second E.",
    is: "Ef sami stafur er á tveimur reitum skaltu athuga hvað tekur við. Til að mynda FELL þarftu að komast frá fyrra L yfir á annað L.",
  },
  'rebus': {
    example: {
      diagram: {"en":"STAND\n  I","is":"STEINN  ÉG  SLEGGJA"},
      en: ["Read the position","The word STAND is printed above the letter I. What does it say?","“I understand.” The I is under STAND. Position words like under, over, in and between are the most common rebus tricks."],
      is: ["Lestu staðsetninguna","Orðið ÉG stendur á milli orðanna STEINN og SLEGGJA. Hvaða orðatiltæki er þetta?","„Ég er milli steins og sleggju.“ Staðsetningarorð eins og undir, yfir, í og milli eru algengustu brögðin í myndagátum."],
    },
    related: 'movie-emoji',
    en: "Say the layout aloud. The word HEAD printed above HEELS reads as “head over heels”. Try words like inside, under or between before looking for synonyms.",
    is: "Lýstu myndinni upphátt. Ef eitt orð er fyrir neðan annað gæti „undir“ verið hluti af svarinu. Prófaðu líka „yfir“, „í“ og „milli“ áður en þú leitar að samheitum.",
  },
  'letter-box': {
    example: {
      diagram: {"en":"top: C A T","is":"efst: M A T"},
      en: ["Switch sides every letter","A, T and C are all on the top side of the box. Can you use the word CAT?","No. Each letter must come from a different side than the letter before it. C followed by A stays on the same side, so the word breaks the rule before you reach T."],
      is: ["Skiptu um hlið eftir hvern staf","M, A og T eru öll á efstu hlið kassans. Má nota orðið MAT?","Nei. Hver stafur þarf að koma af annarri hlið en stafurinn á undan. M og A eru á sömu hlið svo orðið brýtur regluna strax."],
    },
    related: 'ladder',
    en: "A chain like MAP → PEN uses P as a hinge. Before choosing MAP, check that P and E sit on different sides and that PEN reaches a letter you still need.",
    is: "Í keðjunni HÚS → SÓL tengir S orðin. Áður en þú velur HÚS skaltu athuga hvort S og Ó séu á sitt hvorri hliðinni og hvort SÓL nýti ónotaðan staf.",
  },
  'jigsaw': {
    example: {
      diagram: {"en":"12 tiles, all misplaced","is":"12 bitar, allir á röngum stað"},
      en: ["How many swaps?","All twelve tiles are in the wrong places. What is the most swaps you could need?","Eleven. Each swap can put at least one tile in its final place, and the last swap places two. A swap that fixes both tiles at once saves a move."],
      is: ["Hve mörg skipti?","Allir tólf bitarnir eru á röngum stað. Hve mörg skipti gætirðu mest þurft?","Ellefu. Hvert skipti getur sett að minnsta kosti einn bita á réttan stað og síðasta skiptið setur tvo. Skipti sem lagar báða bitana í einu sparar leik."],
    },
    related: 'spot-difference',
    en: "Find a line that runs through several tiles, like a horizon. Match its height across one seam at a time. Leave large areas of a single color until the edges are set.",
    is: "Finndu línu sem liggur yfir marga búta, til dæmis sjóndeildarhring. Láttu hæðina passa við hver samskeyti fyrir sig. Geymdu einlit svæði þar til jaðrarnir eru komnir.",
  },
  'spot-difference': {
    example: {
      diagram: "| | | | |    /    | | | |",
      en: ["Count repeated things","The fence on the left has five posts and the fence on the right looks the same. How do you check it?","Count the posts. The right fence has four, so one is missing. Rows of identical objects such as posts, windows and petals are good places to count rather than compare shapes."],
      is: ["Teldu endurtekna hluti","Girðingin vinstra megin hefur fimm staura og sú hægra megin virðist eins. Hvernig athugarðu það?","Teldu staurana. Hægra megin eru þeir fjórir svo einn vantar. Raðir af eins hlutum, eins og staurar, gluggar og krónublöð, eru góðir staðir til að telja í stað þess að bera saman lögun."],
    },
    related: 'jigsaw',
    en: "Compare one narrow strip at a time, moving from top to bottom. Then scan just the outlines. A missing edge is easy to overlook when the colors match.",
    is: "Berðu saman mjóar ræmur ofan frá og niður. Skoðaðu svo útlínurnar einar og sér. Það er auðvelt að missa af brún sem vantar þegar litirnir eru eins.",
  },
  'memory-sequence': {
    example: {
      diagram: "4 7 4 · 2 7",
      en: ["Look for repeats","The pads flash 4, 7, 4, 2, 7. How can you remember five numbers more easily?","Split it into 4 7 4 and 2 7. The first part goes out and back, and the second part ends on 7 again. Repeats and returns are easier to hold than five separate numbers."],
      is: ["Leitaðu að endurtekningum","Reitirnir lýsast 4, 7, 4, 2, 7. Hvernig er auðveldara að muna fimm tölur?","Skiptu þeim í 4 7 4 og 2 7. Fyrri hlutinn fer út og til baka og sá seinni endar aftur á 7. Endurtekningar er auðveldara að muna en fimm stakar tölur."],
    },
    related: 'pattern-missing',
    en: "Group eight flashes into 3, 3 and 2. For 2 5 8 · 8 5 2 · 1 3, remember a line out and back, then the two corners. Keep both taps on 8.",
    is: "Skiptu átta blikkum í 3, 3 og 2. Fyrir 2 5 8 · 8 5 2 · 1 3 má muna beina línu fram og til baka og svo tvö horn. Mundu að ýta tvisvar á 8.",
  },
  'country-outlines': {
    example: {
      diagram: {"en":"long, narrow, north to south","is":"langt, mjótt, frá norðri til suðurs"},
      en: ["An unusual shape","An outline is very long and narrow and runs north to south along a coastline. Which country fits?","Chile. Few countries are that long and narrow. Norway is long too but widens in the south and has a heavily cut coast. Proportions often decide faster than the shape of the border."],
      is: ["Óvenjuleg lögun","Útlína er mjög löng og mjó og liggur frá norðri til suðurs meðfram strönd. Hvaða land passar?","Síle. Fá lönd eru jafn löng og mjó. Noregur er líka langur en breikkar til suðurs og hefur mjög vogskorna strönd. Hlutföllin skera oft hraðar úr en lögun landamæranna."],
    },
    related: 'flags',
    en: "Ignore the apparent size of the outline. Compare the widest part with the narrowest, then look for an inlet or peninsula you can place on a map.",
    is: "Ekki láta stærð myndarinnar ráða. Berðu breiðasta hlutann saman við þann mjósta og leitaðu svo að flóa eða skaga sem þú þekkir af korti.",
  },
  'movie-emoji': {
    example: {
      diagram: "🦁 👑",
      en: ["Read the symbols as a title","A lion and a crown. Which film is it?","The Lion King. Two symbols often map straight onto the words of the title. If that doesn’t work, read them as the plot instead."],
      is: ["Lestu táknin sem titil","Ljón og kóróna. Hvaða kvikmynd er þetta?","Konungur ljónanna, The Lion King. Tvö tákn vísa oft beint á orðin í titlinum. Ef það gengur ekki skaltu lesa þau sem söguþráðinn."],
    },
    related: 'rebus',
    en: "Try reading the symbols twice, first as words in a title and then as events in a story. After two misses, compare your guess with the word lengths in the English title.",
    is: "Lestu táknin fyrst sem orð í titli og svo sem atburði í sögu. Eftir tvær rangar tilraunir geturðu borið ágiskunina saman við orðalengdir í enska titlinum.",
  },
  'unblock': {
    example: {
      diagram: {"en":"row 2  ■\nrow 3  ▮  ← red lane\nrow 4  ▮\nrow 5  ·","is":"röð 2  ■\nröð 3  ▮  ← braut rauða\nröð 4  ▮\nröð 5  ·"},
      en: ["The shorter way out","A vertical two-square block covers rows 3 and 4 and stands in the red block’s lane in row 3. Row 5 below it is empty and another block is in row 2. Which way should it move?","Down one square. It then covers rows 4 and 5 and row 3 is clear. Moving up would take two squares and need the other block moved first."],
      is: ["Styttri leiðin","Lóðréttur tveggja reita kubbur er í röðum 3 og 4 og stendur í vegi rauða kubbsins í röð 3. Röð 5 fyrir neðan er auð og annar kubbur er í röð 2. Hvert á hann að fara?","Einn reit niður. Þá er hann í röðum 4 og 5 og röð 3 er laus. Upp þyrfti hann að fara tvo reiti og hinn kubburinn að víkja fyrst."],
    },
    related: 'sokoban',
    en: "Find the first block in the red block’s way. Count how far it must slide to clear the lane, then free that many spaces at one end of it.",
    is: "Finndu fyrsta kubbinn sem er fyrir rauða kubbnum. Teldu hvað hann þarf að færast langt til að rýma leiðina og losaðu svo jafnmarga reiti við annan enda hans.",
  },
  'color-flow': {
    example: {
      diagram: "█ █ █\n█ 2 ·\n█ █ █",
      en: ["A dead-end endpoint","The 2 has walls or filled squares on three sides and one empty neighbour. What does that tell you?","The path from that 2 must leave through its only empty neighbour. Draw that step first. Forced moves like this often settle the squares around them."],
      is: ["Endapunktur í blindgötu","Tvisturinn hefur veggi eða fyllta reiti á þrjá vegu og einn auðan nágranna. Hvað segir það þér?","Leiðin frá tvistinum verður að fara um eina auða nágrannann. Teiknaðu það skref fyrst. Þvinguð skref eins og þetta ráða oft reitunum í kring."],
    },
    related: 'pipes',
    en: "An empty corner has just two exits. Unless it holds an endpoint, one path must use both. Leave room for that bend when connecting nearby pairs.",
    is: "Autt horn hefur aðeins tvær útleiðir. Ef þar er enginn endapunktur verður sama leið að nota báðar. Skildu eftir pláss fyrir beygjuna þegar þú tengir næstu pör.",
  },
  'market-rush': {
    example: {
      diagram: "10 × $20  +  10 × $30",
      en: ["Your average price","You buy 10 shares at $20 and later 10 more at $30. At what price do you break even?","$25. You spent $500 on 20 shares, so each one cost $25 on average. Selling above that is a gain, even though the price is below your last purchase."],
      is: ["Meðalverðið þitt","Þú kaupir 10 hluti á $20 og síðar 10 til viðbótar á $30. Á hvaða verði ertu á núlli?","$25. Þú greiddir $500 fyrir 20 hluti svo hver kostaði $25 að meðaltali. Sala yfir því er hagnaður, jafnvel þótt verðið sé undir síðustu kaupum."],
    },
    related: 'balance',
    en: "Watch how much of your game cash is tied up in each company. Ten shares at $20 use $200. A $3 drop then costs $30, even if the price chart barely moves.",
    is: "Fylgstu með hve mikið af leikpeningunum er bundið í hverju félagi. Tíu hlutir á 20 dollara kosta 200 dollara. Lækki verðið um þrjá dollara taparðu 30.",
  },
  'laser-lab': {
    example: {
      diagram: "→ /   and   → \\",
      en: ["Which way does it bounce?","A beam travels to the right and hits a mirror tilted like /. Which way does it go? What if the mirror is tilted like \\?","Up for /, down for \\. Turning a mirror swaps between the two, so every mirror gives the beam exactly two choices."],
      is: ["Hvert speglast geislinn?","Geisli fer til hægri og lendir á spegli sem hallar eins og /. Hvert fer hann? En ef spegillinn hallar eins og \\?","Upp fyrir / og niður fyrir \\. Þegar þú snýrð spegli skiptir hann á milli þessara tveggja, svo hver spegill gefur geislanum nákvæmlega tvo kosti."],
    },
    related: 'putt',
    en: "Trace the beam back from the receiver to the first mirror it could reach. If the beam has to enter from below, reserve that vertical stretch while routing it through the crystals.",
    is: "Rektu geislann frá móttakaranum að næsta spegli. Ef hann þarf að koma að neðan skaltu halda þeirri leið opinni meðan þú finnur leið um kristallana.",
  },
  'rare-answers': {
    example: {
      diagram: {"en":"A planet: Mars or Neptune?","is":"Reikistjarna: Mars eða Neptúnus?"},
      en: ["Common or rare?","The prompt asks for a planet in our solar system. Mars and Neptune are both correct. Which is the better first try?","Usually Neptune. Earth and Mars are among the first planets most people think of, so they tend to score less. Keep the common answer in reserve in case the rarer one isn’t accepted."],
      is: ["Algengt eða sjaldgæft?","Beðið er um reikistjörnu í sólkerfinu okkar. Bæði Mars og Neptúnus eru rétt. Hvort er betra að reyna fyrst?","Yfirleitt Neptúnus. Jörðin og Mars eru meðal fyrstu reikistjarnanna sem fólki dettur í hug og gefa því oft færri stig. Geymdu algenga svarið ef það sjaldgæfara skyldi ekki ganga."],
    },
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
    example: {
      diagram: "●  ·  ◆  ·\n         ·\n         ◎",
      en: ["One command per straight line","The robot ● must pass the beacon ◆ two squares to its right and end at the exit ◎, one more square right and then two squares down. How short can the program be?","Two commands: right 3, then down 2. The beacon lies on the first straight line, so it needs no command of its own. Count turns, not squares."],
      is: ["Ein skipun á hverja beina línu","Vélmennið ● á að fara fram hjá vitanum ◆ tveimur reitum til hægri og enda við útganginn ◎ sem er einum reit lengra til hægri og svo tveimur reitum neðar. Hve stutt getur forritið verið?","Tvær skipanir: hægri 3 og niður 2. Vitinn er á fyrstu beinu línunni og þarf enga eigin skipun. Teldu beygjur, ekki reiti."],
    },
    related: 'parcel-run',
    en: "Split the program at each beacon. If the robot misses the second one, check where the first part actually ends before editing the commands after it.",
    is: "Skiptu forritinu í kafla við hvern vita. Ef vélmennið fer fram hjá öðrum vitanum skaltu kanna hvar fyrsti kaflinn endar áður en þú breytir skipununum sem koma á eftir.",
  },
  'lock-and-key': {
    example: {
      diagram: {"en":"blue key → blue door → red key → red door → exit","is":"blár lykill → blá hurð → rauður lykill → rauð hurð → útgangur"},
      en: ["Work out the order","The exit is behind a red door. The red key is behind a blue door, and the blue key lies in the open. In what order do you go?","Blue key, blue door, red key, red door, exit. Start from the exit and ask which key each door needs. The chain tells you which key to fetch first."],
      is: ["Finndu röðina","Útgangurinn er bak við rauða hurð. Rauði lykillinn er bak við bláa hurð og blái lykillinn liggur á víðavangi. Í hvaða röð ferðu?","Blái lykillinn, bláa hurðin, rauði lykillinn, rauða hurðin, útgangurinn. Byrjaðu við útganginn og spurðu hvaða lykil hver hurð þarf. Keðjan segir þér hvaða lykil á að sækja fyrst."],
    },
    related: 'portal-route',
    en: "Trace a route to the exit and note the first locked door. Find a path to its key that avoids that door. If another door blocks the key, solve that one first.",
    is: "Rektu leið að útganginum og finndu fyrstu læstu dyrnar. Leitaðu að leið að lyklinum sem liggur ekki um þær dyr. Ef aðrar dyr loka leiðinni að lyklinum þarftu að byrja á þeim.",
  },
  'shape-fit': {
    example: {
      diagram: "▢ ▢ ▢\n▢\n▢",
      en: ["A narrow arm","The outline has a one-square-wide arm two squares long. Which pieces can fill it?","Only a piece with a straight arm at least two squares long, such as a line or the long leg of an L. A square or T piece would leave a gap at the end."],
      is: ["Mjór armur","Útlínan hefur eins reits breiðan arm sem er tveir reitir á lengd. Hvaða bitar geta fyllt hann?","Aðeins biti með beinan arm sem er að minnsta kosti tveir reitir, til dæmis bein lína eða langi leggur L-bita. Ferningur eða T-biti skildi eftir gat við endann."],
    },
    related: 'tangram',
    en: "Count empty squares in any pocket you are about to seal off. If the smallest remaining piece has three squares, a pocket of two means the last placement must change.",
    is: "Teldu auða reiti í svæði sem þú ert að loka af. Ef minnsti kubburinn sem er eftir tekur þrjá reiti þarftu að breyta síðustu staðsetningu ef aðeins tveir reitir verða eftir.",
  },
  'thermometers': {
    example: {
      diagram: {"en":"▢\n▢\n▢\n●   column: 2","is":"▢\n▢\n▢\n●   dálkur: 2"},
      en: ["Fill from the bulb","A four-cell thermometer stands upright with its bulb at the bottom. It is the only thermometer in its column, and the column clue is 2. Which cells are filled?","The bottom two. A thermometer always fills from the bulb without gaps, so two filled cells must be the bulb and the cell above it."],
      is: ["Fylltu frá kúlunni","Fjögurra reita hitamælir stendur uppréttur með kúluna neðst. Hann er eini hitamælirinn í dálkinum og vísbending dálksins er 2. Hvaða reitir eru fylltir?","Neðstu tveir. Hitamælir fyllist alltaf frá kúlunni án bila svo tveir fylltir reitir eru kúlan og reiturinn fyrir ofan."],
    },
    related: 'picture',
    en: "Number the cells from the bulb. Filling cell four commits you to the first three as well. An empty second cell rules out every cell beyond it on that thermometer.",
    is: "Teldu reitina frá kúlunni. Ef fjórði reiturinn er fylltur þurfa fyrstu þrír líka að vera fullir. Sé annar reiturinn auður verða allir á eftir honum auðir á sama mæli.",
  },
  'train-sort': {
    example: {
      diagram: {"en":"A: [1][2] →   spare: —   goal: —","is":"A: [1][2] →   aukaspor: —   mark: —"},
      en: ["Park the wagon in the way","Track A holds wagon 1 and then wagon 2 at the movable end. Wagon 1 has to reach the destination first. How many moves do you need?","Three. Move 2 to the spare track, move 1 to the destination, then bring 2 over behind it."],
      is: ["Leggðu vagninum sem er fyrir","Á spori A er vagn 1 og svo vagn 2 við endann sem má hreyfa. Vagn 1 þarf að komast fyrst á áfangastað. Hve marga leiki þarftu?","Þrjá. Færðu 2 á aukasporið, 1 á áfangastaðinn og svo 2 þangað á eftir honum."],
    },
    related: 'water-lab',
    en: "Only the rightmost wagon can move. To get at the wagon behind it, park the end wagon on a spare track. Keep the destination free for the wagon you actually want.",
    is: "Aðeins má færa vagninn lengst til hægri. Til að ná næsta vagni skaltu geyma þann ysta á aukabraut. Haltu brautinni sem næsti vagn á að fara á lausri.",
  },
  'food-atlas': {
    example: {
      diagram: {"en":"rice · saffron · seafood · wide pan","is":"hrísgrjón · saffran · sjávarfang · víð panna"},
      en: ["Ingredients and the pan","Rice coloured with saffron, seafood, and a wide, shallow pan. Which dish is it?","Paella, from the Valencia region of Spain. Rice and seafood fit many dishes. The saffron and the shallow pan narrow it to one."],
      is: ["Hráefni og panna","Hrísgrjón lituð með saffrani, sjávarfang og víð, grunn panna. Hvaða réttur er þetta?","Paella, frá Valensíahéraði á Spáni. Hrísgrjón og sjávarfang passa við marga rétti. Saffranið og grunna pannan þrengja valið niður í einn."],
    },
    related: 'iceland-uncovered',
    en: "Separate ingredients from technique. Rice and fish occur in many dishes. Whether the rice is pressed, fried or cooked in broth can narrow the choices before you spend a point on a clue.",
    is: "Greindu á milli hráefnis og aðferðar. Hrísgrjón og fiskur koma víða fyrir. Eru grjónin pressuð, steikt eða soðin í soði? Það gæti sparað þér stig fyrir aðra vísbendingu.",
  },
  'wild-talents': {
    example: {
      diagram: "🧠 ½ 💤",
      en: ["Half asleep","Which animal can sleep with one half of its brain while the other half stays alert?","Dolphins, and some birds can do it too. It lets a dolphin keep surfacing to breathe while it rests."],
      is: ["Hálfsofandi","Hvaða dýr getur sofið með öðru heilahvelinu á meðan hitt er vakandi?","Höfrungar, og sumir fuglar geta það líka. Þannig getur höfrungur haldið áfram að koma upp til að anda á meðan hann hvílist."],
    },
    related: 'fact-or-fox',
    en: "Ask which part of the animal does the work. A clue about detecting movement through water points you toward a different sense than one about seeing prey in the dark.",
    is: "Hvaða líkamshluti gerir dýrinu þetta kleift? Vísbending um að greina hreyfingu í vatni vísar á annað skynfæri en vísbending um að sjá bráð í myrkri.",
  },
  'iceland-uncovered': {
    example: {
      diagram: "jökull + á + lón",
      en: ["Read the name in parts","A lagoon full of floating icebergs lies beside the Ring Road in the south-east. What is it called?","Jökulsárlón. Jökull is a glacier, á a river and lón a lagoon. The name describes the place: a lagoon fed by a glacier, draining to the sea through a short river."],
      is: ["Lestu nafnið í hlutum","Lón fullt af fljótandi ísjökum liggur við hringveginn á Suðausturlandi. Hvað heitir það?","Jökulsárlón. Nafnið lýsir staðnum: lón sem jökull fæðir og rennur til sjávar um stutta á."],
    },
    related: 'country-outlines',
    en: "Look for landscape words inside place names. A name ending in -foss suggests a waterfall, -jökull a glacier and -vík a bay. Use the second part of the clue to distinguish similar places.",
    is: "Skoðaðu síðari lið örnefnisins. Ef tveir fossar koma til greina skaltu leita að vísbendingu um ána, landshlutann eða það sem er í grennd við fossinn áður en þú velur.",
  },
  'game-worlds': {
    example: {
      diagram: "⛏️ 🧱 🌙",
      en: ["What does the player do?","You build anything from blocks, dig for materials and need shelter before night falls. Which game is it?","Minecraft. Many games have blocky graphics. The combination of building, digging and surviving the night is what points to this one."],
      is: ["Hvað gerir leikmaðurinn?","Þú byggir hvað sem er úr kubbum, grefur eftir efni og þarft skjól áður en nóttin skellur á. Hvaða leikur er þetta?","Minecraft. Margir leikir eru kubbslegir. Samspil byggingar, grafar og þess að lifa af nóttina bendir á þennan."],
    },
    related: 'movie-emoji',
    en: "Several games might share a setting. Turn the clue into a verb. Are you building, exploring or trying to escape? Compare that action with what the player does most often in each choice.",
    is: "Margir leikir gerast í svipuðum heimi. Hvaða sögn lýsir vísbendingunni best? Byggirðu, kannarðu umhverfið eða reynirðu að flýja? Berðu það saman við það sem þú gerir oftast í hverjum leik.",
  },
  'space-files': {
    example: {
      diagram: "🌋 Mars",
      en: ["The tallest volcano","The largest known volcano in the solar system is about two and a half times the height of Mount Everest. Where is it?","Olympus Mons on Mars. Mars has no moving plates, so the volcano stayed over the same hot spot and kept growing."],
      is: ["Hæsta eldfjallið","Stærsta þekkta eldfjall sólkerfisins er um tvisvar og hálfu sinni hærra en Everest. Hvar er það?","Olympus Mons á Mars. Á Mars eru engir flekar á hreyfingu svo eldfjallið hélst yfir sama heita reitnum og hélt áfram að stækka."],
    },
    related: 'fact-or-fox',
    en: "Look at what orbits what. A clue about an icy world could fit several objects. If it circles a planet, start by looking for moons among the choices.",
    is: "Hvað gengur á braut um hvað? Ísilagður hnöttur getur verið ýmislegt. Ef hann gengur um reikistjörnu skaltu byrja á að leita að tunglum meðal svaranna.",
  },
  'invention-desk': {
    example: {
      diagram: "📡 🍫",
      en: ["An accidental discovery","An engineer working on radar equipment noticed that a chocolate bar in his pocket had melted. What did that lead to?","The microwave oven. Percy Spencer worked out that the microwaves from the radar equipment were heating the chocolate. The first microwave ovens followed in the 1940s."],
      is: ["Uppgötvun fyrir tilviljun","Verkfræðingur sem vann við ratsjárbúnað tók eftir að súkkulaðistykki í vasa hans hafði bráðnað. Hvað leiddi það af sér?","Örbylgjuofninn. Percy Spencer áttaði sig á að örbylgjur frá ratsjánni hituðu súkkulaðið. Fyrstu örbylgjuofnarnir komu á fimmta áratug síðustu aldar."],
    },
    related: 'fyrst',
    en: "Reconstruct the original problem. A clue about keeping something dry might describe the first use of a material that later became famous for a completely different purpose.",
    is: "Hvaða vanda átti að leysa í upphafi? Vísbending um að halda einhverju þurru gæti lýst fyrstu notum efnis sem varð síðar þekkt fyrir allt annað.",
  },
  'soundcheck': {
    example: {
      diagram: "🎻 ↓",
      en: ["Bow, strings and posture","The player draws a bow across the strings and holds the instrument upright between the knees, resting on a spike. Which instrument is it?","The cello. A violin and a viola are also bowed, but they rest on the shoulder. The double bass is played standing or on a high stool."],
      is: ["Bogi, strengir og staða","Hljóðfæraleikarinn dregur boga yfir strengi og heldur hljóðfærinu uppréttu milli hnjánna á pinna. Hvaða hljóðfæri er þetta?","Selló. Fiðla og víóla eru líka strokin en hvíla á öxlinni. Kontrabassi er leikinn standandi eða á háum stól."],
    },
    related: 'lag',
    en: "Separate the player’s motion from what vibrates. Pressing a key can set a string, a reed or a column of air in motion. Which of those does the clue describe?",
    is: "Greindu á milli hreyfingar hljóðfæraleikarans og þess sem titrar. Þegar ýtt er á lykil getur strengur, blað eða loftsúla farið af stað. Hverju lýsir vísbendingin?",
  },
  'fact-or-fox': {
    example: {
      diagram: {"en":"octopus hearts · banana berries · goldfish memory","is":"hjörtu kolkrabba · bananaber · minni gullfiska"},
      en: ["Find the bluff","Octopuses have three hearts. Bananas count as berries. Goldfish only remember things for three seconds. Which one is false?","The goldfish claim. In experiments, goldfish have remembered feeding signals for weeks or months. The other two sound strange but are true."],
      is: ["Finndu blekkinguna","Kolkrabbar hafa þrjú hjörtu. Bananar teljast ber. Gullfiskar muna aðeins í þrjár sekúndur. Hvað er rangt?","Fullyrðingin um gullfiskana. Í tilraunum hafa gullfiskar munað fóðurmerki vikum eða mánuðum saman. Hinar tvær hljóma undarlega en eru sannar."],
    },
    related: 'wild-talents',
    en: "Read each claim as a test. For a sentence containing “every” or “never”, one counterexample is enough to disprove it. Look for that exception before picking the bluff.",
    is: "Prófaðu hverja fullyrðingu fyrir sig. Ef þar stendur „alltaf“ eða „aldrei“ nægir eitt mótdæmi til að hrekja hana. Leitaðu að þeirri undantekningu áður en þú velur lygina.",
  },
  'password-puzzle': {
    example: {
      diagram: "maple2024  →  maple2026",
      en: ["Change one part","Your made-up password is maple2024. A new rule says the digits must add up to 10. What is the smallest change?","Change the 4 to a 6. 2 + 0 + 2 + 6 = 10, and the letters stay as they were, so the earlier rules still hold."],
      is: ["Breyttu einum hluta","Uppdiktaða lykilorðið þitt er hlynur2024. Ný regla segir að tölustafirnir eigi að gera samtals 10. Hver er minnsta breytingin?","Breyttu 4 í 6. 2 + 0 + 2 + 6 = 10 og stafirnir haldast óbreyttir svo fyrri reglurnar standast áfram."],
    },
    related: 'symbol-sum',
    en: "If the two digits must add up to 12 and your clue word is sun, try 5sun7 as part of your invented password. Keep this block together while adjusting the length elsewhere.",
    is: "Ef tölustafirnir tveir eiga að gefa 12 saman og lausnarorðið er sol skaltu prófa 5sol7 sem hluta af tilbúna lykilorðinu. Haltu þessum hluta óbreyttum þegar þú lagar lengdina.",
  },
  'hidden-fleet': {
    example: {
      diagram: "~ ~ ? ~ ? ~ ?    → 3",
      en: ["When the count is full","A row’s clue is 3. Four of its squares are already known to be water, and three are unknown. What are the unknown squares?","All three are ship. The row needs three ship squares and only three squares are left. Mark them, then check which ships could cover them."],
      is: ["Þegar talan fyllist","Vísbending raðar er 3. Vitað er að fjórir reitir hennar eru sjór og þrír eru óþekktir. Hvað eru óþekktu reitirnir?","Allir þrír eru skip. Röðin þarf þrjá skipsreiti og aðeins þrír eru eftir. Merktu þá og athugaðu svo hvaða skip gætu þakið þá."],
    },
    related: 'mines',
    en: "Start with the zeros: those rows and columns are all water. The four-square ship needs a row or column with at least 4, so look there next. A row with a single ship square must belong to a vertical ship.",
    is: "Byrjaðu á núllunum: þær raðir og dálkar eru bara sjór. Fjögurra reita skipið þarf röð eða dálk með að minnsta kosti 4, svo skoðaðu þær næst. Ef aðeins einn skipareitur er í röð hlýtur skipið að liggja lóðrétt.",
  },
  'black-box': {
    example: {
      diagram: "→ · · · · · →",
      en: ["A beam that passes straight through","A beam enters on the left of a row and comes out directly opposite on the right. What does that tell you?","There are no atoms in that row or in the rows on either side of it. An atom in a neighbouring row would have deflected the beam on its way past."],
      is: ["Geisli sem fer beint í gegn","Geisli fer inn vinstra megin í röð og kemur út beint á móti hægra megin. Hvað segir það þér?","Engar frumeindir eru í þeirri röð né í röðunum sitt hvoru megin við hana. Frumeind í næstu röð hefði beint geislanum af leið."],
    },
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
    example: {
      diagram: "▢ ✕\n✕ ✕",
      en: ["The square beside a corner","The top-left corner is empty. Why is the square diagonally next to it usually a poor move?","A disc there often lets your rival take the corner next turn. Corner discs can never be flipped, so giving one away costs more than the discs you gain now."],
      is: ["Reiturinn við hornið","Efra vinstra hornið er autt. Hvers vegna er reiturinn á ská við það yfirleitt slæmur leikur?","Skífa þar gerir andstæðingnum oft kleift að taka hornið í næsta leik. Hornskífum er aldrei hægt að snúa, svo það kostar meira að gefa horn en þær skífur sem þú vinnur núna."],
    },
    related: 'last-edge',
    en: "Compare Black’s moves after White’s strongest reply. Flipping three discs now can lose a corner next turn. A corner disc cannot be bracketed from both sides, so it stays yours.",
    is: "Berðu leiki svarts saman eftir besta svar hvíts. Þótt þú snúir þremur skífum núna gætirðu misst horn í næsta leik. Ekki er hægt að loka hornskífu inni frá báðum hliðum og því heldurðu henni.",
  },
  'last-edge': {
    example: {
      diagram: "▢ ▢ ▢",
      en: ["Keep control","Your rival opens a chain of three boxes, and another long chain remains elsewhere. Should you take all three?","Take the first box. Then draw the line at the far end so the last two boxes form one pair your rival can close with a single stroke. They gain two boxes but must open the next long chain for you."],
      is: ["Haltu frumkvæðinu","Andstæðingurinn opnar keðju þriggja kassa og önnur löng keðja er eftir annars staðar. Áttu að taka alla þrjá?","Taktu fyrsta kassann. Dragðu síðan línuna yst svo síðustu tveir kassarnir verði eitt par sem andstæðingurinn lokar með einu striki. Hann fær tvo kassa en þarf svo að opna næstu löngu keðju fyrir þig."],
    },
    related: 'corner-tactics',
    en: "Drawing the third side of an empty box gives your opponent a fourth side to claim. Before taking a box yourself, look for a second box you can close on the extra turn.",
    is: "Ef þú teiknar þriðju hlið kassans getur mótherjinn lokað honum. Áður en þú lokar kassa skaltu athuga hvort þú getir lokað öðrum í aukaleiknum.",
  },
  'parcel-run': {
    example: {
      diagram: {"en":"pickup (2,3) → delivery (5,1)","is":"sókn (2,3) → afhending (5,1)"},
      en: ["Count the blocks","With no walls in the way, how many moves does it take to ride from a pickup at column 2, row 3 to a delivery at column 5, row 1?","Five. Three columns across plus two rows up. On a grid without diagonal moves the order doesn’t matter, so pick the turns that avoid walls."],
      is: ["Teldu reitina","Ef engir veggir eru fyrir, hve marga leiki tekur að hjóla frá sókn í dálki 2, röð 3 að afhendingu í dálki 5, röð 1?","Fimm. Þrír dálkar til hliðar og tvær raðir upp. Á reitaborði án skálína skiptir röðin ekki máli, svo veldu beygjurnar sem forðast veggi."],
    },
    related: 'lock-and-key',
    en: "You carry one parcel at a time. Compare the empty rides from delivery A to pickup B and from delivery B to pickup A. Include the trip from the last delivery to the flag.",
    is: "Þú flytur einn pakka í einu. Berðu saman leiðirnar frá afhendingu A að pakka B og frá afhendingu B að pakka A. Teldu líka ferðina frá síðustu afhendingu að fánanum.",
  },
  'odd-word': {
    example: {
      diagram: {"en":"Mercury  Venus  Pluto  Mars","is":"Merkúríus  Venus  Plútó  Mars"},
      en: ["Test against the clue","The clue is “planets”. Which word is the odd one out?","Pluto. Since 2006 it has been classed as a dwarf planet, while the other three are planets."],
      is: ["Prófaðu gegn vísbendingunni","Vísbendingin er „reikistjörnur“. Hvaða orð á ekki heima í hópnum?","Plútó. Frá árinu 2006 hefur hann verið flokkaður sem dvergreikistjarna en hin þrjú eru reikistjörnur."],
    },
    related: 'tengingar',
    en: "Test every choice against the exact clue. In “things that fly”, a bat fits alongside a gull and a bee. In “birds”, the same bat would be out.",
    is: "Prófaðu hvert orð við nákvæma vísbendingu. Meðal dýra sem fljúga passar leðurblaka með mávi og býflugu. Ef spurt er um fugla dettur leðurblakan út.",
  },
  'shared-letter': {
    example: {
      diagram: {"en":"BLACK  CLOUD  MAGIC","is":"KAFFI  FISKUR  FJALL"},
      en: ["Narrow it word by word","Which single letter appears in all three words?","C. BLACK and CLOUD share L and C. MAGIC has C but no L, so only C is left."],
      is: ["Þrengdu hringinn orð fyrir orð","Hvaða stafur kemur fyrir í öllum þremur orðunum?","F. KAFFI og FISKUR deila F, I og K. FJALL hefur F en hvorki I né K, svo F stendur eftir."],
    },
    related: 'word-trail',
    en: "Compare the shortest two words first. MAP and HAM share A and M. Check those two letters against CAT. Only A survives.",
    is: "Byrjaðu á tveimur stystu orðunum. SÓL og SALUR eiga S og L sameiginlega. Berðu þá stafi saman við HÚS. Aðeins S kemur fyrir í öllum þremur.",
  },
  'compound': {
    example: {
      diagram: {"en":"___ BALL   /   ___ FLAKE","is":"___ BOLTI   /   ___ KORN"},
      en: ["One part, two words","Which word completes both? Options: BASE, SNOW, FOOT.","SNOW makes SNOWBALL and SNOWFLAKE. BASE and FOOT both make a ball word, but neither makes a flake."],
      is: ["Einn hluti, tvö orð","Hvaða orð fullkomnar bæði? Kostir: FÓT, SNJÓ, KÖRFU.","SNJÓ myndar SNJÓBOLTI og SNJÓKORN. FÓT og KÖRFU mynda bæði boltaorð en hvorugt myndar korn."],
    },
    related: 'shared-letter',
    en: "Try the same beginning on both endings. RAIN makes RAINCOAT and RAINBOW. A tempting answer like OVER works with COAT but fails the second test.",
    is: "Prófaðu sama upphaf á báða síðari liðina. SNJÓ gefur bæði SNJÓKÚLA og SNJÓKARL. Athugaðu alltaf bæði orðin áður en þú svarar.",
  },
  'word-trail': {
    example: {
      diagram: {"en":"D₅ R₂ E₃ B₁ A₄","is":"Ð₅ R₂ A₃ B₁ U₄"},
      en: ["Read by number","Put the letters in the order of their numbers. What is the word?","BREAD. B is first, then R, E, A and finally D."],
      is: ["Lestu eftir tölunum","Raðaðu stöfunum eftir tölunum. Hvaða orð er þetta?","BRAUÐ. B er fyrst, svo R, A, U og loks Ð."],
    },
    related: 'scrambles',
    en: "The number tells you where the letter belongs. In T₍3₎ C₍1₎ A₍2₎, start with C, then take A and finish with T. Read by position to get CAT.",
    is: "Talan segir hvar stafurinn á heima. Í L₍3₎ S₍1₎ Ó₍2₎ byrjarðu á S, tekur svo Ó og endar á L. Í réttri röð færðu SÓL.",
  },
  'mirror-grid': {
    example: {
      diagram: "■ ▢ ▢ | ▢ ▢ ▢",
      en: ["Count from the outside","In a six-square row, the outermost square on the left is marked. Which square on the right must be marked?","The outermost square on the right. It is three squares from the center line on the left, so it is three squares from the line on the right too."],
      is: ["Teldu utan frá","Í sex reita röð er ysti reiturinn vinstra megin merktur. Hvaða reit hægra megin þarf að merkja?","Ysta reitinn hægra megin. Hann er þremur reitum frá miðlínunni vinstra megin og því líka þremur reitum frá henni hægra megin."],
    },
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
    example: {
      diagram: "● · ·\n· ● ·\n? ▲ ·",
      en: ["Rows and columns together","Use ●, ▲ and ■ once in every row and column. What goes in the bottom-left square?","■. The bottom row already has ▲, so it needs ● and ■. The left column already has ● at the top, so the bottom-left square must be ■."],
      is: ["Raðir og dálkar saman","Notaðu ●, ▲ og ■ einu sinni í hverri röð og hverjum dálki. Hvað fer í neðsta vinstra reitinn?","■. Í neðstu röðinni er ▲ þegar svo hana vantar ● og ■. Í vinstri dálkinum er ● efst svo neðsti vinstri reiturinn verður að vera ■."],
    },
    related: 'sudoku',
    en: "If a row is missing a circle and a triangle, inspect the columns of the gaps. A circle already in one column forces the triangle into that gap.",
    is: "Ef hring og þríhyrning vantar í röð skaltu skoða dálka auðu reitanna. Ef hringur er þegar í öðrum dálkinum verður þríhyrningurinn að fara þar.",
  },
  'pixel-diff': {
    example: {
      diagram: {"en":"4 rows × 5 columns","is":"4 raðir × 5 dálkar"},
      en: ["Fewest switches","On a board of 4 rows and 5 columns, every light differs from the target. What is the fewest switches that fixes it?","Four. Switching every row flips each light exactly once. Switching every column would also work but needs five."],
      is: ["Fæstir rofar","Á borði með 4 röðum og 5 dálkum er hvert einasta ljós ólíkt markinu. Hve fáa rofa þarf til að laga það?","Fjóra. Ef þú skiptir hverri röð snýst hvert ljós nákvæmlega einu sinni. Að skipta hverjum dálki virkar líka en þarf fimm."],
    },
    related: 'lights',
    en: "Switching a row and a column flips their intersection twice. It ends where it started. Use that crossing to protect a light that already matches the target.",
    is: "Ef þú breytir bæði röð og dálki skiptir ljósið á mótunum tvisvar um stöðu. Það endar eins og það byrjaði. Nýttu þetta til að varðveita ljós sem er þegar rétt.",
  },
  'prime-sieve': {
    example: {
      diagram: {"en":"odd · even · odd · even","is":"oddatala · slétt · oddatala · slétt"},
      en: ["Alternate odd and even","Why must odd and even numbers take turns around the ring?","Two odd numbers add up to an even number, and so do two even numbers. An even number larger than 2 is never prime, so every neighbouring pair needs one odd and one even number."],
      is: ["Oddatölur og sléttar tölur til skiptis","Hvers vegna þurfa oddatölur og sléttar tölur að skiptast á í hringnum?","Tvær oddatölur gera saman slétta tölu og það gera tvær sléttar tölur líka. Slétt tala stærri en 2 er aldrei frumtala, svo hvert par nágranna þarf eina oddatölu og eina slétta."],
    },
    related: 'factor-map',
    en: "Check the closing pair early. After starting with 1, you could finish with 4 because 1 + 4 is prime. Finishing with 8 would make 9, which divides by 3.",
    is: "Athugaðu strax hvaða tölur geta lokað hringnum. Ef þú byrjar á 1 mætti enda á 4 því 1 + 4 er frumtala. Með 8 fengirðu 9 sem er deilanleg með 3.",
  },
  'factor-map': {
    example: {
      diagram: "210   ←   4  5  6  7  9  11",
      en: ["Use the prime factors","Which three tiles multiply to 210?","210 = 2 × 3 × 5 × 7. 4 needs two 2s and 9 needs two 3s, so both are out, and 11 isn’t a factor at all. That leaves 5 × 6 × 7 = 210."],
      is: ["Notaðu frumþættina","Hvaða þrír reitir gefa 210 þegar þeir eru margfaldaðir saman?","210 = 2 × 3 × 5 × 7. Í 4 eru tveir tvistar og í 9 tveir þristar svo þeir falla út, og 11 gengur ekki upp í 210. Eftir stendur 5 × 6 × 7 = 210."],
    },
    related: 'prime-sieve',
    en: "For a target of 72, try a tile showing 8. Divide 72 by 8 and look for two remaining tiles whose product is 9. A tile showing 5 can be ruled out immediately.",
    is: "Ef markið er 72 skaltu prófa reit með 8. Deildu 72 með 8 og leitaðu að tveimur reitum sem gefa 9 þegar þeir eru margfaldaðir saman. Þú getur strax útilokað 5.",
  },
  'intersection': {
    example: {
      diagram: "A · · · B",
      en: ["Halfway","Two outposts are four squares apart in the same row and a relay reaches two steps. Where can one relay cover both?","Exactly halfway, two squares from each. One relay then covers both and the second relay is free for the rest."],
      is: ["Á miðri leið","Tvær útstöðvar eru fjórum reitum hvor frá annarri í sömu röð og endurvarpi nær tveimur skrefum. Hvar getur einn endurvarpi náð til beggja?","Nákvæmlega á miðri leið, tveimur reitum frá hvorri. Þá dugir einn endurvarpi fyrir báðar og hinn er laus fyrir hinar."],
    },
    related: 'signal-range',
    en: "Count horizontal and vertical steps together. Two across and one up costs three. Start with an outpost that only one relay can reach, then use the second relay for the uncovered outposts.",
    is: "Leggðu saman lárétt og lóðrétt skref. Tvö til hliðar og eitt upp gera þrjú. Byrjaðu á húsi sem aðeins ein stöð nær til og veldu svo seinni stöðina út frá húsunum sem eftir eru.",
  },
  'signal-range': {
    example: {
      diagram: "    ·\n  · · ·\n· · ◉ · ·\n  · · ·\n    ·",
      en: ["Count the ring","On an open grid, how many squares are exactly two steps from the antenna ◉?","Eight. Four are two steps straight out in each direction, and four are one step across and one step up or down. Walls can push squares further away, so check for detours."],
      is: ["Teldu hringinn","Á opnu borði, hve margir reitir eru nákvæmlega tveimur skrefum frá loftnetinu ◉?","Átta. Fjórir eru tveimur skrefum beint út í hverja átt og fjórir eru eitt skref til hliðar og eitt upp eða niður. Veggir geta lengt leiðina svo athugaðu krókaleiðir."],
    },
    related: 'intersection',
    en: "For distance three, mark the squares reachable in one step mentally, then expand twice. Exclude anything you reached earlier. A wall may force a detour even to a nearby square.",
    is: "Ef fjarlægðin er þrjú skaltu finna reiti í einu skrefi, svo tveimur og loks þremur. Slepptu þeim sem þú komst fyrr á. Veggur getur lengt leiðina að nálægum reit.",
  },
  'knight-route': {
    example: {
      diagram: "c1 → ? → e5",
      en: ["Two jumps","A knight on c1 must reach e5 in two moves. Which square is in between?","d3. From c1 that is one file across and two ranks up, and from d3 to e5 is the same jump again."],
      is: ["Tvö stökk","Riddari á c1 á að komast á e5 í tveimur leikjum. Hvaða reitur er á milli?","d3. Frá c1 er það ein lína til hliðar og tvær raðir upp og frá d3 á e5 er sama stökk aftur."],
    },
    related: 'skak',
    en: "A knight jumps two squares along one axis and one across. With two jumps left, list the squares one jump from the flag. Which of them can you land on now?",
    is: "Riddarinn stekkur tvo reiti í eina átt og einn þvert á hana. Þegar tvö stökk eru eftir skaltu finna reitina sem eru einu stökki frá fánanum. Á hvern þeirra kemstu núna?",
  },
  'rook-route': {
    example: {
      diagram: "· ■ · 🚩\n· · · ·\n♜ · · ·",
      en: ["Choose the clear corner","The rook is bottom left and the flag top right. A block sits in the top row, and the bottom row and right column are clear. What is the route?","Slide right along the bottom row, then up the right column. Two moves. Going up first would leave the block between you and the flag."],
      is: ["Veldu auða hornið","Hrókurinn er neðst til vinstri og flaggið efst til hægri. Kubbur er í efstu röðinni en neðsta röðin og hægri dálkurinn eru auð. Hver er leiðin?","Renndu til hægri eftir neðstu röðinni og svo upp hægri dálkinn. Tveir leikir. Ef þú færir fyrst upp stæði kubburinn milli þín og flaggsins."],
    },
    related: 'bishop-route',
    en: "When the flag is off your row and column, look at the other two corners of the rectangle you form with it. Either could give you a clear two-move route.",
    is: "Ef fáninn er hvorki í þinni röð né dálki skaltu skoða hin tvö horn rétthyrningsins sem þú og fáninn mynda. Um annað þeirra gæti verið greið leið í tveimur leikjum.",
  },
  'bishop-route': {
    example: {
      diagram: {"en":"dark square → dark square","is":"dökkur reitur → dökkur reitur"},
      en: ["Square colours","Can a bishop ever reach a square of the other colour?","No. Every diagonal step keeps the bishop on the same colour, so the flag is always on the bishop’s colour. Use that to rule out turning points quickly."],
      is: ["Litir reitanna","Getur biskup nokkurn tíma komist á reit af hinum litnum?","Nei. Hvert skáhallt skref heldur biskupnum á sama lit, svo flaggið er alltaf á lit biskupsins. Notaðu það til að útiloka beygjustaði fljótt."],
    },
    related: 'rook-route',
    en: "Trace the diagonals out from the flag until they hit blocks. Where one meets an open diagonal from your bishop, you have a possible turning point.",
    is: "Rektu skálínurnar frá fánanum þar til þær rekast á hindrun. Þar sem ein þeirra sker opna skálínu frá biskupnum geturðu breytt um stefnu.",
  },
  'ice-slide': {
    example: {
      diagram: "●  ·  ⚑  ·  ■",
      en: ["Where will you stop?","Start on the dot at the left. The black square is a wall. If you slide right, do you finish on the flag? Which side would need a wall to make that move work?","You pass the flag and stop on the fourth square. To stop on the third square from that direction, the fourth square would need to be a wall. Look for an approach from above or below instead."],
      is: ["Hvar stopparðu?","Byrjaðu á punktinum til vinstri. Svarti reiturinn er veggur. Lendirðu á fánanum ef þú rennir þér til hægri? Hvar þyrfti veggurinn að vera til að það gengi?","Þú ferð fram hjá fánanum og stoppar á fjórða reit. Til að stoppa á þeim þriðja úr þessari átt þyrfti veggurinn að vera á fjórða reit. Athugaðu hvort þú komist að ofan eða neðan."],
    },
    related: 'maze',
    en: "Sliding across the flag is not enough. Find a wall or board edge immediately beyond it. Approach from the opposite side so that the obstacle stops you on the flag.",
    is: "Það dugar ekki að renna yfir fánann. Finndu vegg eða jaðar borðsins alveg við hann. Komdu úr gagnstæðri átt svo hindrunin stöðvi þig á fánanum.",
  },
  'arrow-trail': {
    example: {
      diagram: "→ 🚩\n↑",
      en: ["Work backwards","Before you leave the start, which squares should you look at first?","The squares next to the flag whose arrows point into it. Your trail has to end on one of them, so work back from there to the start."],
      is: ["Unnið aftur á bak","Hvaða reiti ættirðu að skoða áður en þú leggur af stað?","Reitina við flaggið með örvum sem vísa á það. Slóðin þín þarf að enda á einum þeirra, svo vinndu þig aftur á bak þaðan að upphafinu."],
    },
    related: 'color-hop',
    en: "Read the arrows on the square you leave. A neighbor pointing back at you can be a dead end. Check its other arrows before taking the step.",
    is: "Lestu örvarnar á reitnum sem þú ferð af. Nágrannareitur með ör til baka gæti verið blindgata. Skoðaðu hinar örvarnar á honum áður en þú stígur skrefið.",
  },
  'color-hop': {
    example: {
      diagram: {"en":"blue → yellow → purple → blue","is":"blár → gulur → fjólublár → blár"},
      en: ["Follow the cycle","You are on a purple tile. Its neighbours are blue, yellow and purple. Which can you step to?","Blue. After purple the colours start again from blue. Yellow and another purple aren’t allowed."],
      is: ["Fylgdu hringnum","Þú stendur á fjólubláum reit. Nágrannarnir eru blár, gulur og fjólublár. Hvert máttu stíga?","Á bláa reitinn. Eftir fjólublátt byrjar röðin aftur á bláu. Gulur og annar fjólublár eru ekki leyfðir."],
    },
    related: 'arrow-trail',
    en: "From blue, compare all neighboring yellow tiles. Discard any with no purple exit unless the yellow tile itself is your goal. Only edge neighbors count.",
    is: "Af bláum reit skaltu skoða gulu reitina sem deila hlið með honum. Slepptu þeim sem liggja ekki að fjólubláum reit nema markið sé á gula reitnum sjálfum.",
  },
  'portal-route': {
    example: {
      diagram: "● A · · · ·\n· · · · A 🚩",
      en: ["Two steps, not six","The flag is six steps away on foot. A is right next to you and its twin is next to the flag. How many steps through the portal?","Two. One step onto A carries you to the other A, and one more reaches the flag."],
      is: ["Tvö skref í stað sex","Flaggið er sex skrefum frá þér fótgangandi. A er rétt hjá þér og tvíburi þess er við flaggið. Hve mörg skref eru það um gáttina?","Tvö. Eitt skref á A flytur þig á hitt A-ið og eitt skref í viðbót nær flagginu."],
    },
    related: 'lock-and-key',
    en: "Before entering A, inspect the other A. Count the steps from that exit to the flag. A portal next to the flag can carry you all the way back across the board.",
    is: "Skoðaðu hitt A áður en þú stígur á A. Teldu skrefin þaðan að fánanum. Hlið við hliðina á fánanum getur flutt þig alla leið yfir á hinn enda borðsins.",
  },
  'ridge-walk': {
    example: {
      diagram: "1  2  4  3",
      en: ["Too steep","Heights along a row are 1, 2, 4, 3. Can you walk straight from left to right?","No. The step from 2 to 4 climbs two levels at once. Look for a 3 in the row above or below to climb in single steps."],
      is: ["Of bratt","Hæðirnar í röð eru 1, 2, 4, 3. Geturðu gengið beint frá vinstri til hægri?","Nei. Skrefið frá 2 í 4 klífur tvær hæðir í einu. Leitaðu að þristi í röðinni fyrir ofan eða neðan til að klífa eitt skref í senn."],
    },
    related: 'number-path',
    en: "From height 3 you may step to 2, 3 or 4. To reach 5, look for a connected strip of 4s. Walking sideways at the same height can lead to the only safe climb.",
    is: "Úr hæð 3 máttu fara í 2, 3 eða 4. Til að ná í 5 skaltu leita að samfelldri röð af fjörkum. Stundum þarftu að ganga í sömu hæð áður en þú kemst upp.",
  },
  'turn-test': {
    example: {
      diagram: "▢\n▢\n▢ ▢",
      en: ["Follow both arms","An L shape has its long arm pointing up and its foot pointing right. What does it look like after a quarter turn clockwise?","The long arm points right and the foot points down. Turning clockwise takes up to right and right to down."],
      is: ["Fylgdu báðum örmum","L-laga form hefur langa arminn upp og fótinn til hægri. Hvernig lítur það út eftir fjórðungssnúning réttsælis?","Langi armurinn vísar til hægri og fóturinn niður. Réttsælis snúningur fer frá upp í hægri og frá hægri í niður."],
    },
    related: 'mirror-test',
    en: "Follow one distinctive tip. A quarter turn clockwise takes a tip pointing up to the right. Check a second feature to rule out a reflected copy.",
    is: "Fylgdu einum áberandi oddi. Við fjórðung úr snúningi réttsælis færist oddur sem vísar upp til hægri. Skoðaðu annað sérkenni til að útiloka spegilmynd.",
  },
  'mirror-test': {
    example: {
      diagram: "F  |  ?",
      en: ["Flip, don’t turn","The letter F is reflected across a vertical line. Which way do its bars point?","To the left. A reflection across a vertical line swaps left and right but keeps top and bottom. A rotation would also move the bars to the bottom or turn them sideways."],
      is: ["Spegla, ekki snúa","Stafurinn F er speglaður um lóðrétta línu. Í hvaða átt vísa armarnir?","Til vinstri. Speglun um lóðrétta línu skiptir á vinstri og hægri en heldur efri og neðri hluta. Snúningur myndi líka færa armana niður eða leggja þá á hlið."],
    },
    related: 'turn-test',
    en: "Imagine folding the page along the line. A point touching the fold stays put. A point two squares away lands two squares beyond it, directly across the line.",
    is: "Ímyndaðu þér að brjóta blaðið eftir línunni. Punktur á brotinu helst kyrr. Punktur tveimur reitum frá brotinu lendir beint á móti, tveimur reitum handan þess.",
  },
  'pattern-missing': {
    example: {
      diagram: "● ■ ■ ● ■ ■ ● _ ■",
      en: ["Find the unit","What shape fills the gap?","■. The unit is ● ■ ■. The third copy starts at the seventh shape, so the eighth is its first square."],
      is: ["Finndu eininguna","Hvaða form fyllir eyðuna?","■. Einingin er ● ■ ■. Þriðja eintakið byrjar á sjöunda forminu svo það áttunda er fyrsti ferningurinn."],
    },
    related: 'memory-sequence',
    en: "Try the shortest repeating unit first. In A B A A B _ the double A marks a boundary between two copies of A B A. The gap needs A.",
    is: "Prófaðu stystu endurtekninguna fyrst. Í A B A A B _ liggja mörkin milli tveggja eintaka af A B A þar sem tvö A standa saman. Í eyðuna fer A.",
  },
  'symbol-sum': {
    example: {
      diagram: "▲ + ▲ = 10\n▲ + ● = 9\n● + ■ = 7",
      en: ["Start with the repeat","What is each symbol worth?","▲ = 5 from the first clue. Then ● = 9 − 5 = 4, and ■ = 7 − 4 = 3. Start with the clue that uses only one kind of symbol."],
      is: ["Byrjaðu á endurtekningunni","Hvers virði er hvert tákn?","▲ = 5 samkvæmt fyrstu vísbendingunni. Þá er ● = 9 − 5 = 4 og ■ = 7 − 4 = 3. Byrjaðu á vísbendingunni sem notar aðeins eina tegund tákns."],
    },
    related: 'magic-square',
    en: "If two stars and a circle total 13 and the same two stars alone total 8, subtract the second clue from the first. The circle is 5 and each star is 4.",
    is: "Ef tvær stjörnur og hringur gefa 13 en stjörnurnar tvær gefa 8 skaltu draga seinni summuna frá þeirri fyrri. Hringurinn er 5 og hvor stjarna er 4.",
  },
};
