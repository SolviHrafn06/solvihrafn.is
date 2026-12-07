// Original answer lists, roughly ordered from familiar to less familiar.
export const rarePacks = [
  {
    "theme": "world",
    "en": "World capitals",
    "is": "Höfuðborgir",
    "prompt": "Name a national capital.",
    "icePrompt": "Nefndu höfuðborg.",
    "raw": "Reykjavík\nLondon\nParis\nRome|Róm\nWashington DC~Washington\nTokyo|Tókýó\nBerlin|Berlín\nMadrid\nCopenhagen|Kaupmannahöfn\nOslo|Osló\nStockholm|Stokkhólmur\nHelsinki\nDublin|Dyflinn\nVienna|Vín\nPrague|Prag\nLisbon|Lissabon\nAthens|Aþena\nCairo|Kaíró\nNairobi\nOttawa\nCanberra\nWellington\nBuenos Aires\nSantiago\nLima\nQuito\nBogotá\nBrasília\nMontevideo\nAsunción\nSucre\nMexico City|Mexíkóborg\nHavana|Havana~Havanna\nKingston\nKingstown\nNassau\nCastries\nRoseau\nBridgetown\nBelmopan\nManagua\nTegucigalpa\nSan José\nPanama City|Panamaborg\nSan Salvador\nGuatemala City\nPort of Spain\nBangkok\nHanoi\nVientiane\nPhnom Penh\nKuala Lumpur\nSingapore|Singapúr\nBandar Seri Begawan\nManila\nSeoul|Seúl\nBeijing|Peking\nUlaanbaatar\nNew Delhi\nKathmandu|Katmandú\nThimphu\nDhaka\nIslamabad\nKabul\nTashkent\nBishkek\nDushanbe\nAstana\nAshgabat\nBaku\nYerevan\nTbilisi\nAnkara\nNicosia\nMuscat\nDoha\nAmman\nBeirut\nRiyadh\nKuwait City\nAbu Dhabi\nBaghdad|Bagdad\nTehran|Teheran\nTunis|Túnis\nRabat\nAlgiers|Algeirsborg\nTripoli|Trípólí\nDakar\nAccra\nAbuja\nBamako\nNiamey\nOuagadougou\nLomé\nPorto-Novo\nYamoussoukro\nMonrovia\nFreetown\nConakry\nBissau\nPraia\nBanjul\nNouakchott\nYaoundé\nLusaka\nHarare\nLilongwe\nGaborone\nWindhoek\nMaputo\nMaseru\nKigali\nGitega\nAddis Ababa\nDjibouti\nAsmara\nMogadishu\nJuba\nKampala\nDodoma\nKinshasa\nBrazzaville\nLibreville\nLuanda\nMalabo\nBangui\nN’Djamena\nAntananarivo\nPort Louis\nMoroni\nVictoria\nSão Tomé\nHoniara\nPort Vila\nSuva\nApia\nNuku’alofa\nFunafuti\nMajuro\nPalikir\nNgerulmud\nPort Moresby\nDili\nMalé\nTallinn\nRiga|Ríga\nVilnius\nWarsaw|Varsjá\nBratislava\nBudapest\nLjubljana\nZagreb\nSarajevo\nBelgrade|Belgrad\nPodgorica\nSkopje\nTirana\nSofia|Sófía\nBucharest|Búkarest\nChișinău\nKyiv~Kiev\nMinsk\nBrussels|Brussel\nBern\nVaduz\nValletta\nAndorra la Vella\nSan Marino\nLuxembourg|Lúxemborg\nMonaco|Mónakó\nVatican City|Vatíkanið\nAmsterdam\nMoscow|Moskva"
  },
  {
    "theme": "world",
    "en": "Canadian places",
    "is": "Staðir í Kanada",
    "prompt": "Name a Canadian provincial or territorial capital.",
    "icePrompt": "Nefndu höfuðborg kanadísks héraðs eða sjálfstjórnarsvæðis.",
    "raw": "Toronto\nQuébec City~Quebec\nVictoria\nEdmonton\nWinnipeg\nHalifax\nRegina\nFredericton\nCharlottetown\nSt John’s~Saint Johns\nWhitehorse\nYellowknife\nIqaluit"
  },
  {
    "theme": "world",
    "en": "Europe",
    "is": "Evrópa",
    "prompt": "Name a European microstate or a country smaller than 5,000 km² in Europe.",
    "icePrompt": "Nefndu evrópskt smáríki eða Evrópuríki undir 5.000 km².",
    "raw": "Vatican City~Vatican|Vatíkanið\nMonaco|Mónakó\nSan Marino|San Marínó\nLiechtenstein\nAndorra\nMalta\nLuxembourg|Lúxemborg"
  },
  {
    "theme": "world",
    "en": "American places",
    "is": "Staðir í Bandaríkjunum",
    "prompt": "Name a U.S. state capital.",
    "icePrompt": "Nefndu höfuðborg fylkis í Bandaríkjunum.",
    "raw": "Boston\nAustin\nDenver\nAtlanta\nPhoenix\nNashville\nHonolulu\nSacramento\nTallahassee\nRaleigh\nColumbus\nAlbany\nIndianapolis\nSalt Lake City\nRichmond\nJuneau\nSanta Fe\nOklahoma City\nHartford\nProvidence\nMadison\nLansing\nBaton Rouge\nMontgomery\nJackson\nColumbia\nLittle Rock\nDover\nAnnapolis\nHarrisburg\nTrenton\nConcord\nAugusta\nMontpelier\nCharleston\nTopeka\nLincoln\nDes Moines\nBismarck\nPierre\nCheyenne\nHelena\nBoise\nSalem\nOlympia\nCarson City\nSpringfield\nJefferson City\nFrankfort\nSaint Paul~St Paul"
  },
  {
    "theme": "world",
    "en": "Rivers",
    "is": "Ár",
    "prompt": "Name a river that flows through or along Germany.",
    "icePrompt": "Nefndu á sem rennur um Þýskaland eða meðfram landamærunum.",
    "raw": "Rhine~Rhein|Rín\nDanube~Donau|Dóná\nElbe|Elfa\nOder|Odra\nWeser\nMain\nMoselle~Mosel\nNeckar\nSpree\nHavel\nSaale\nEms\nIsar\nInn\nLech\nRuhr\nLahn\nSaar\nFulda\nWerra\nUnstrut\nNahe\nRems\nMulde\nAltmühl\nSchwarze Elster\nWeisse Elster~Weiße Elster\nLippe"
  },
  {
    "theme": "local",
    "en": "Reykjavík",
    "is": "Reykjavík",
    "prompt": "Name a neighbourhood or district of Reykjavík.",
    "icePrompt": "Nefndu hverfi í Reykjavík.",
    "raw": "Breiðholt\nGrafarvogur\nÁrbær\nVesturbær\nMiðborg\nLaugardalur\nHlíðahverfi~Hlíðar\nHáaleiti\nBústaðir\nÚlfarsárdalur\nGrafarholt\nKjalarnes\nNorðlingaholt\nSeljahverfi\nFellahverfi\nBakkahverfi\nVogar~Vogahverfi\nTeigar\nTún\nSundahverfi\nHólahverfi\nLönd\nRéttarholt"
  },
  {
    "theme": "local",
    "en": "Municipalities",
    "is": "Sveitarfélög",
    "prompt": "Name an Icelandic municipality.",
    "icePrompt": "Nefndu sveitarfélag á Íslandi.",
    "raw": "Reykjavíkurborg~Reykjavík\nKópavogsbær~Kópavogur\nHafnarfjarðarkaupstaður~Hafnarfjörður\nAkureyrarbær~Akureyri\nReykjanesbær\nGarðabær\nMosfellsbær\nÁrborg~Sveitarfélagið Árborg\nAkraneskaupstaður~Akranes\nVestmannaeyjabær~Vestmannaeyjar\nÍsafjarðarbær\nFjarðabyggð\nMúlaþing\nNorðurþing\nSkagafjörður\nSuðurnesjabær\nBorgarbyggð\nSeltjarnarnesbær~Seltjarnarnes\nGrindavíkurbær~Grindavík\nÖlfus~Sveitarfélagið Ölfus\nHveragerðisbær~Hveragerði\nHornafjörður~Sveitarfélagið Hornafjörður\nRangárþing eystra\nRangárþing ytra\nHúnaþing vestra\nDalvíkurbyggð\nFjallabyggð\nSnæfellsbær\nGrundarfjarðarbær~Grundarfjörður\nDalabyggð\nReykhólahreppur\nVesturbyggð\nBolungarvíkurkaupstaður~Bolungarvík\nSúðavíkurhreppur\nStrandabyggð\nKaldrananeshreppur\nÁrneshreppur\nSkagaströnd~Sveitarfélagið Skagaströnd\nÞingeyjarsveit\nSvalbarðsstrandarhreppur\nGrýtubakkahreppur\nEyjafjarðarsveit\nHörgársveit\nLanganesbyggð\nVopnafjarðarhreppur\nSkaftárhreppur\nMýrdalshreppur\nBláskógabyggð\nHrunamannahreppur\nSkeiða- og Gnúpverjahreppur\nFlóahreppur\nGrímsnes- og Grafningshreppur\nHvalfjarðarsveit\nSkorradalshreppur\nEyja- og Miklaholtshreppur"
  },
  {
    "theme": "local",
    "en": "Icelandic mountains",
    "is": "Fjöll á Íslandi",
    "prompt": "Name a mountain or volcanic massif in Iceland.",
    "icePrompt": "Nefndu fjall eða eldfjall á Íslandi.",
    "raw": "Esja\nHekla\nKirkjufell\nHvannadalshnúkur\nHerðubreið\nSnæfellsjökull\nEyjafjallajökull\nKatla\nAskja\nBárðarbunga\nGrímsvötn\nÖræfajökull\nSúlur\nKaldbakur\nKeilir\nBláhnúkur\nBrennisteinsalda\nHrafntinnusker\nHengill\nVífilsfell\nHelgafell\nÚlfarsfell\nAkrafjall\nSkessuhorn\nSkarðsheiði\nHafnarfjall\nBaula\nDrápuhlíðarfjall\nEyrarfjall\nBúlandstindur\nVestrahorn\nEystrahorn\nLómagnúpur\nFremrinámar\nKrafla\nHverfjall~Hverfell\nBláfjöll\nFagradalsfjall\nLitli-Hrútur\nSundhnúkur\nÞorbjörn\nÞríhnúkagígur\nSnaefell~Snæfell\nStóri-Dímon\nVaðlaheiði\nReynisfjall\nHjörleifshöfði\nBúrfell\nBjólfur\nHádegisfjall\nMóskarðshnúkar\nÞverfellshorn\nMælifell\nKerlingarfjöll\nHofsjökull\nTindfjöll\nMælifellshnjúkur\nHelgrindur"
  },
  {
    "theme": "local",
    "en": "Icelandic lakes",
    "is": "Vötn á Íslandi",
    "prompt": "Name a lake in Iceland, natural or man-made.",
    "icePrompt": "Nefndu stöðuvatn á Íslandi. Uppistöðulón teljast með.",
    "raw": "Þingvallavatn\nMývatn\nKleifarvatn\nKerið\nÞórisvatn\nLagarfljót\nLangisjór\nHvalvatn\nApavatn\nLaugarvatn\nÚlfljótsvatn\nSkorradalsvatn\nHítarvatn\nHreðavatn\nBaulárvallavatn\nSelvallavatn\nHóp\nVesturhópsvatn\nMiklavatn\nSvínavatn\nHraunsvatn\nMásvatn\nVestmannsvatn\nBotnsvatn\nVíti~Vítisvatn\nÖskjuvatn\nGrænavatn\nDjúpavatn\nElliðavatn\nRauðavatn\nVífilsstaðavatn\nHafravatn\nMeðalfellsvatn\nSilungavatn\nSandvatn\nFrostastaðavatn\nHágöngulón\nBlöndulón\nHálslón\nSultartangalón\nSigöldulón\nKvíslavatn\nHrauneyjalón\nHvítárvatn\nHagavatn\nJökulsárlón\nFjallsárlón\nVeiðivötn"
  },
  {
    "theme": "nature",
    "en": "Flightless birds",
    "is": "Ófleygir fuglar",
    "prompt": "Name a living flightless bird. Domestic breeds don’t count.",
    "icePrompt": "Nefndu ófleygan fugl sem er ekki útdauður. Húsdýr teljast ekki með.",
    "raw": "Ostrich|strútur\nEmu|emúi\nKiwi|kívífugl\nPenguin|mörgæs\nEmperor penguin|keisaramörgæs\nKing penguin|kóngamörgæs\nLittle penguin|dvergmörgæs\nAdélie penguin|adelíumörgæs\nGentoo penguin\nChinstrap penguin\nMacaroni penguin\nRockhopper penguin\nHumboldt penguin\nMagellanic penguin\nGalápagos penguin\nAfrican penguin\nYellow-eyed penguin\nSouthern cassowary~cassowary|kasúari\nNorthern cassowary\nDwarf cassowary\nGreater rhea~rhea|nandú\nLesser rhea~Darwins rhea\nKākāpō~Kakapo|kakópáfagaukur\nTakahē~Takahe\nWeka\nKagu\nInaccessible Island rail\nGuam rail\nLord Howe woodhen\nFlightless cormorant\nAuckland teal\nCampbell teal\nFalkland steamer duck\nMagellanic steamer duck\nFuegian steamer duck\nSomali ostrich\nNorth Island brown kiwi\nGreat spotted kiwi\nLittle spotted kiwi\nOkarito kiwi\nSouthern brown kiwi"
  },
  {
    "theme": "nature",
    "en": "Sharks",
    "is": "Hákarlar",
    "prompt": "Name a kind of shark.",
    "icePrompt": "Nefndu hákarlategund.",
    "raw": "Great white shark~great white|hvítháfur\nHammerhead shark~hammerhead|hamarsháfur\nWhale shark|hvalháfur\nTiger shark|tígrisháfur\nBull shark\nGreenland shark|grænlandshákarl\nBasking shark|beinhákarl\nMako shark~shortfin mako\nBlue shark|bláháfur\nNurse shark\nLemon shark\nBlacktip reef shark\nWhitetip reef shark\nOceanic whitetip shark\nThresher shark\nGoblin shark\nFrilled shark\nCookiecutter shark\nMegamouth shark\nZebra shark\nLeopard shark\nHorn shark\nAngel shark\nPorbeagle|hámeri\nSalmon shark\nSand tiger shark\nBonnethead\nGreat hammerhead\nScalloped hammerhead\nSmooth hammerhead\nSpiny dogfish|háfur\nVelvet belly lanternshark\nDwarf lanternshark\nPygmy shark\nEpaulette shark\nWobbegong\nBroadnose sevengill shark\nBluntnose sixgill shark\nGulper shark\nKitefin shark\nPacific sleeper shark\nBlack dogfish\nLongfin mako\nSilky shark\nSpinner shark\nSwell shark\nTasselled wobbegong\nPort Jackson shark"
  },
  {
    "theme": "nature",
    "en": "Cats",
    "is": "Kattardýr",
    "prompt": "Name a wild member of the cat family.",
    "icePrompt": "Nefndu villt kattardýr.",
    "raw": "Lion|ljón\nTiger|tígrisdýr\nLeopard|hlébarði\nCheetah|blettatígur\nJaguar|jagúar\nSnow leopard|snjóhlébarði\nCougar~puma~mountain lion|púma\nBobcat\nEurasian lynx~lynx|gaupa\nCanada lynx\nIberian lynx\nCaracal\nServal\nOcelot\nMargay\nFishing cat\nSand cat\nPallas’s cat~manul\nClouded leopard\nSunda clouded leopard\nJaguarundi\nGeoffroy’s cat\nKodkod\nAndean mountain cat\nPampas cat\nBlack-footed cat\nJungle cat\nRusty-spotted cat\nFlat-headed cat\nMarbled cat\nBornean bay cat~bay cat\nAsian golden cat\nAfrican golden cat\nLeopard cat\nIriomote cat\nEuropean wildcat~wildcat\nAfrican wildcat\nChinese mountain cat"
  },
  {
    "theme": "nature",
    "en": "Trees",
    "is": "Tré",
    "prompt": "Name a kind of tree that bears cones.",
    "icePrompt": "Nefndu trjátegund sem ber köngla.",
    "raw": "Pine|fura\nSpruce|greni\nFir|þinur\nLarch|lerki\nCedar|sedrusviður\nCypress|kýprusviður\nJuniper|einir\nHemlock|hemlokkur\nDouglas fir|döglingsviður\nRedwood|rauðviður\nGiant sequoia|risafura\nMonkey puzzle tree~Araucaria araucana\nNorfolk Island pine\nWollemi pine\nBunya pine\nDawn redwood\nBald cypress\nEastern red cedar\nWestern red cedar\nYew|ýr\nTamarack\nScots pine|skógarfura\nLodgepole pine|stafafura\nSitka spruce|sitkagreni\nNorway spruce|rauðgreni\nWhite spruce|hvítgreni\nBlack spruce\nNoble fir\nBalsam fir\nGrand fir\nAlpine larch\nEuropean larch|evrópulerki\nSiberian larch|síberíulerki\nKorean pine\nSwiss stone pine\nBristlecone pine\nAtlas cedar\nLebanon cedar\nDeodar cedar\nJapanese cedar\nChinese fir"
  },
  {
    "theme": "nature",
    "en": "Bird families",
    "is": "Fuglar",
    "prompt": "Name a member of the crow family.",
    "icePrompt": "Nefndu fugl af ætt hröfnunga.",
    "raw": "Common raven~raven|hrafn\nCarrion crow~crow|kráka\nAmerican crow\nHooded crow\nRook|hrókur\nJackdaw|dvergkráka\nEurasian magpie~magpie|skjór\nBlue jay\nEurasian jay\nCanada jay\nSteller’s jay\nGreen jay\nFlorida scrub-jay\nCalifornia scrub-jay\nPinyon jay\nSiberian jay\nNutcracker\nClark’s nutcracker\nRed-billed chough\nAlpine chough\nAzure-winged magpie\nTaiwan blue magpie\nCommon green magpie\nRufous treepie\nGrey treepie\nBlack-billed magpie\nYellow-billed magpie\nFish crow\nHouse crow\nPied crow\nTorresian crow\nNew Caledonian crow"
  },
  {
    "theme": "nature",
    "en": "Whales and dolphins",
    "is": "Hvalir og höfrungar",
    "prompt": "Name a whale, dolphin or porpoise.",
    "icePrompt": "Nefndu hval, höfrung eða marsvín.",
    "raw": "Blue whale|steypireyður\nHumpback whale|hnúfubakur\nOrca~killer whale|háhyrningur\nSperm whale|búrhvalur\nNarwhal|náhvalur\nBeluga|mjaldur\nFin whale|langreyður\nMinke whale|hrefna\nGray whale~grey whale|gráhvalur\nBowhead whale|grænlandssléttbakur\nNorth Atlantic right whale|íslandssléttbakur\nSouthern right whale\nNorth Pacific right whale\nSei whale|sandreyður\nBryde’s whale\nOmura’s whale\nRice’s whale\nPygmy right whale\nPilot whale|grindhvalur\nLong-finned pilot whale\nShort-finned pilot whale\nBottlenose dolphin|flöskunefur\nCommon dolphin\nSpinner dolphin\nStriped dolphin\nWhite-beaked dolphin|hnýðingur\nAtlantic white-sided dolphin|leiftur\nPacific white-sided dolphin\nRisso’s dolphin\nAmazon river dolphin~boto\nGanges river dolphin\nIrrawaddy dolphin\nHector’s dolphin\nMāui dolphin\nHarbour porpoise~harbor porpoise|hnísa\nVaquita\nDall’s porpoise\nSpectacled porpoise\nFinless porpoise\nCuvier’s beaked whale\nSowerby’s beaked whale\nBlainville’s beaked whale\nBaird’s beaked whale\nNorthern bottlenose whale|andarnefja\nFalse killer whale\nPygmy sperm whale\nDwarf sperm whale"
  },
  {
    "theme": "nature",
    "en": "Dinosaur genera",
    "is": "Risaeðluættkvíslir",
    "prompt": "Name a non-avian dinosaur genus.",
    "icePrompt": "Nefndu ættkvísl risaeðla. Fuglar teljast ekki með.",
    "raw": "Tyrannosaurus~T Rex\nTriceratops\nVelociraptor\nStegosaurus\nBrachiosaurus\nDiplodocus\nAnkylosaurus\nSpinosaurus\nAllosaurus\nIguanodon\nParasaurolophus\nCarnotaurus\nApatosaurus\nBrontosaurus\nArgentinosaurus\nGiganotosaurus\nDeinonychus\nOviraptor\nPachycephalosaurus\nPlateosaurus\nCoelophysis\nDilophosaurus\nEdmontosaurus\nMaiasaura\nPachyrhinosaurus\nStyracosaurus\nTherizinosaurus\nUtahraptor\nMicroraptor\nYutyrannus\nPsittacosaurus\nProtoceratops\nPentaceratops\nCorythosaurus\nLambeosaurus\nEuoplocephalus\nNodosaurus\nPolacanthus\nSauropelta\nKentrosaurus\nGigantspinosaurus\nAmargasaurus\nMamenchisaurus\nCamarasaurus\nSaltasaurus\nShunosaurus\nJobaria\nNigersaurus\nPatagotitan\nDreadnoughtus\nSuchomimus\nBaryonyx\nConcavenator\nAcrocanthosaurus\nCarcharodontosaurus\nMapusaurus\nCeratosaurus\nMajungasaurus\nRajasaurus\nEoraptor\nHerrerasaurus\nLesothosaurus\nHypsilophodon\nDryosaurus\nTenontosaurus\nOuranosaurus\nCamptosaurus\nMononykus\nAvimimus\nCitipati\nGigantoraptor\nSinosauropteryx"
  },
  {
    "theme": "table",
    "en": "Fruit",
    "is": "Ávextir",
    "prompt": "Name an edible citrus fruit or citrus hybrid.",
    "icePrompt": "Nefndu sítrusávöxt eða blending sem er ætur.",
    "raw": "Orange|appelsína\nLemon|sítróna\nLime|líma~límóna\nGrapefruit|greipaldin\nMandarin|mandarína\nClementine|klementína\nTangerine|tangerína\nPomelo|risagreip~pómeló\nBlood orange|blóðappelsína\nMeyer lemon\nKey lime\nPersian lime\nKumquat|kúmkvatt\nYuzu\nCalamansi~calamondin\nCitron\nBuddha’s hand\nBergamot|bergamót\nUgli fruit~Jamaican tangelo\nMinneola tangelo\nOroblanco~sweetie\nSudachi\nKabosu\nFinger lime\nMakrut lime~kaffir lime\nSatsuma\nTangelo"
  },
  {
    "theme": "table",
    "en": "Cheese",
    "is": "Ostar",
    "prompt": "Name a kind of cheese.",
    "icePrompt": "Nefndu ostategund.",
    "raw": "Cheddar\nMozzarella\nParmesan~Parmigiano Reggiano\nBrie\nCamembert\nFeta\nGouda\nEdam\nSwiss cheese\nEmmental\nGruyère\nRoquefort\nGorgonzola\nManchego\nHalloumi\nRicotta\nMascarpone\nHavarti\nJarlsberg\nComté\nPecorino Romano~Pecorino\nProvolone\nTaleggio\nFontina\nMonterey Jack\nPepper Jack\nColby\nRed Leicester\nDouble Gloucester\nCheshire\nWensleydale\nStilton\nDanish blue~Danablu\nCabrales\nValdeón\nMahón\nIdiazabal\nOssau-Iraty\nSaint-Nectaire\nReblochon\nRaclette\nMorbier\nMunster\nÉpoisses\nPont-l’Évêque\nLivarot\nCantal\nSalers\nBleu d’Auvergne\nFourme d’Ambert\nVacherin Mont d’Or\nTête de Moine\nSbrinz\nAppenzeller\nTilsit\nLimburger\nQuark\nPaneer\nChhena\nQueso fresco\nCotija\nOaxaca\nChihuahua\nNabulsi\nAkkawi\nKashkaval\nSirene\nBryndza\nOscypek\nBundz\nLeipäjuusto\nGeitost~Gjetost~brunost\nGamleost\nCasu marzu"
  },
  {
    "theme": "table",
    "en": "Bread",
    "is": "Brauð",
    "prompt": "Name a type of bread or flatbread.",
    "icePrompt": "Nefndu brauðtegund eða flatbrauð.",
    "raw": "Baguette|baguette~snittubrauð\nSourdough|súrdeigsbrauð\nPita|pítubrauð\nNaan\nTortilla\nBrioche\nFocaccia\nCiabatta\nBagel|beygla\nChallah\nPumpernickel\nRye bread|rúgbrauð\nSoda bread\nDamper\nInjera\nChapati~roti\nParatha\nPuri\nBhatura\nLavash\nBarbari\nSangak\nTaftoon\nManakish\nKhobz\nMsemen\nBatbout\nPão de queijo\nArepa\nBolo do caco\nPão alentejano\nPan de cristal\nPan de muerto\nConcha\nPandesal\nShokupan\nAnpan\nMelon pan\nMantou\nBaozi\nShaobing\nLefse\nKnäckebröd|hrökkbrauð\nRúgbrauð|rúgbrauð\nLaufabrauð\nFlatkaka~flatkökur\nHverabrauð\nBannock\nFrybread\nScone\nEnglish muffin\nCrumpet\nBarmbrack\nBara brith\nBretzel~pretzel|kringla\nZopf\nPletzel\nGrissini\nPane carasau\nTigelle\nPiadina\nRöggelchen\nSimiti~simit\nBazlama\nGözleme\nPide"
  },
  {
    "theme": "table",
    "en": "Spice rack",
    "is": "Krydd",
    "prompt": "Name a culinary spice. Herbs made from leaves don’t count here.",
    "icePrompt": "Nefndu krydd. Kryddjurtir sem eru notaðar fyrir laufin teljast ekki með.",
    "raw": "Black pepper~pepper|pipar~svartur pipar\nCinnamon|kanill\nCumin|kúmín\nPaprika|paprikuduft\nGinger|engifer\nTurmeric|túrmerik\nCloves~clove|negull\nNutmeg|múskat\nCardamom|kardimommur\nSaffron|saffran\nAllspice|allrahanda\nStar anise|stjörnuanís\nAnise seed|anísfræ\nFennel seed|fennelfræ\nCaraway|kúmen\nCoriander seed|kóríanderfræ\nMustard seed|sinnepsfræ\nCelery seed|sellerífræ\nFenugreek|fenugrikk\nSumac|súmak\nVanilla|vanilla\nMace|múskatblóm\nCayenne pepper|cayennepipar\nSichuan pepper\nPink peppercorn\nWhite pepper|hvítur pipar\nGrains of paradise\nLong pepper\nCubeb\nAjwain\nNigella seed~black cumin\nAnnatto\nAsafoetida\nGalangal\nAmchur\nMahleb\nBlack cardamom\nJuniper berries|einiber\nSansho\nWattleseed"
  },
  {
    "theme": "table",
    "en": "Apples",
    "is": "Epli",
    "prompt": "Name an apple cultivar.",
    "icePrompt": "Nefndu eplategund.",
    "raw": "Granny Smith\nPink Lady~Cripps Pink\nGolden Delicious\nRed Delicious\nGala\nFuji\nHoneycrisp\nBraeburn\nJonagold\nMcIntosh\nCox’s Orange Pippin~Cox\nBramley\nJazz\nKanzi\nCosmic Crisp\nAmbrosia\nCortland\nEmpire\nJonathan\nIdared\nRome Beauty\nWinesap\nNorthern Spy\nSpartan\nLobo\nBoskoop\nGravenstein\nElstar\nSantana\nTopaz\nAriane\nRubinette\nEgremont Russet\nAshmead’s Kernel\nRibston Pippin\nWorcester Pearmain\nDiscovery\nJames Grieve\nBen Davis\nArkansas Black\nNewtown Pippin\nEsopus Spitzenburg\nCalville Blanc d’Hiver\nMutsu~Crispin\nSweeTango~Minneiska\nOpal\nLiberty\nEnterprise\nGoldRush\nPristine\nFreedom"
  },
  {
    "theme": "culture",
    "en": "Strings",
    "is": "Strengjahljóðfæri",
    "prompt": "Name a string instrument.",
    "icePrompt": "Nefndu strengjahljóðfæri.",
    "raw": "Guitar|gítar\nViolin|fiðla\nCello|selló\nBass guitar|bassagítar~bassi\nHarp|harpa\nViola|víóla\nDouble bass~contrabass|kontrabassi\nBanjo|banjó\nUkulele|úkelele~úkúlele\nMandolin|mandólín\nLute|lúta\nSitar|sítar\nPiano|píanó\nHarpsichord|semball\nClavichord|klavíkord\nDulcimer|dúlsímer\nZither|sítra\nOud|úd\nBaglama~saz\nBalalaika|balalæka\nDomra\nKoto\nShamisen\nErhu\nPipa\nGuzheng\nGuqin\nKora\nNgoni\nNyckelharpa\nHardanger fiddle\nHurdy-gurdy\nKantele\nKamancheh\nSantur~santur\nSarod\nSarangi\nVeena~vina\nTanpura\nCharango\nTres\nCuatro\nRequinto\nBandura\nKobza\nMorin khuur\nRebab\nKravik lyre\nLyre|lýra\nAutoharp\nAppalachian dulcimer\nPedal steel guitar"
  },
  {
    "theme": "culture",
    "en": "Winds",
    "is": "Blásturshljóðfæri",
    "prompt": "Name a wind instrument.",
    "icePrompt": "Nefndu blásturshljóðfæri.",
    "raw": "Trumpet|trompet\nFlute|flauta\nSaxophone|saxófónn\nClarinet|klarínett\nTrombone|básúna\nTuba|túba\nOboe|óbó\nBassoon|fagott\nFrench horn|horn\nPiccolo|piccoloflauta\nRecorder|blokkflauta\nBagpipes|sekkjapípa\nHarmonica|munnharpa~munnherpa\nPan flute|panflauta\nOcarina|ókarína\nDidgeridoo\nEnglish horn~cor anglais|enskt horn\nEuphonium\nCornet|kornett\nFlugelhorn\nSousaphone|súsafónn\nBugle\nBass clarinet\nContrabassoon\nBasset horn\nShawm\nDulcian\nCrumhorn\nSackbut\nSerpent\nOphicleide\nAlphorn\nShakuhachi\nBansuri\nNey\nDizi\nXiao\nSuona\nSheng\nDuduk\nZurna\nKaval\nUilleann pipes\nTin whistle\nMelodica\nBandoneon\nAccordion|harmonikka"
  },
  {
    "theme": "culture",
    "en": "Classical music",
    "is": "Klassísk tónlist",
    "prompt": "Name a composer of Western classical music.",
    "icePrompt": "Nefndu tónskáld úr vestrænni klassískri tónlist.",
    "raw": "Mozart~Wolfgang Amadeus Mozart\nBeethoven~Ludwig van Beethoven\nBach~Johann Sebastian Bach\nChopin~Frédéric Chopin\nTchaikovsky~Pyotr Ilyich Tchaikovsky\nVivaldi~Antonio Vivaldi\nBrahms~Johannes Brahms\nDebussy~Claude Debussy\nHaydn~Joseph Haydn\nSchubert~Franz Schubert\nHandel~George Frideric Handel\nWagner~Richard Wagner\nVerdi~Giuseppe Verdi\nPuccini~Giacomo Puccini\nMahler~Gustav Mahler\nLiszt~Franz Liszt\nRavel~Maurice Ravel\nDvořák~Antonín Dvořák\nSibelius~Jean Sibelius\nGrieg~Edvard Grieg\nStravinsky~Igor Stravinsky\nShostakovich~Dmitri Shostakovich\nProkofiev~Sergei Prokofiev\nRachmaninoff~Sergei Rachmaninoff\nSchumann~Robert Schumann\nClara Schumann\nFanny Mendelssohn\nFelix Mendelssohn~Mendelssohn\nHildegard of Bingen~Hildegard von Bingen\nGuillaume de Machaut~Machaut\nJosquin des Prez~Josquin\nPalestrina\nTomás Luis de Victoria~Victoria\nClaudio Monteverdi~Monteverdi\nHenry Purcell~Purcell\nJean-Baptiste Lully~Lully\nJean-Philippe Rameau~Rameau\nFrançois Couperin~Couperin\nDomenico Scarlatti~Scarlatti\nArcangelo Corelli~Corelli\nGeorg Philipp Telemann~Telemann\nBarbara Strozzi~Strozzi\nÉlisabeth Jacquet de La Guerre\nLuigi Boccherini~Boccherini\nAntonio Salieri~Salieri\nLouise Farrenc~Farrenc\nHector Berlioz~Berlioz\nGeorges Bizet~Bizet\nCharles Gounod~Gounod\nCésar Franck~Franck\nCamille Saint-Saëns~Saint Saens\nGabriel Fauré~Fauré\nLili Boulanger\nNadia Boulanger\nAmy Beach\nFlorence Price\nSamuel Coleridge-Taylor\nWilliam Grant Still\nEthel Smyth\nRalph Vaughan Williams~Vaughan Williams\nEdward Elgar~Elgar\nGustav Holst~Holst\nBenjamin Britten~Britten\nBéla Bartók~Bartók\nZoltán Kodály~Kodály\nLeoš Janáček~Janáček\nKarol Szymanowski~Szymanowski\nWitold Lutosławski~Lutosławski\nKrzysztof Penderecki~Penderecki\nKaija Saariaho~Saariaho\nArvo Pärt\nJohn Adams\nSteve Reich\nPhilip Glass\nToru Takemitsu~Takemitsu\nHildur Guðnadóttir\nJón Leifs"
  },
  {
    "theme": "culture",
    "en": "Nintendo",
    "is": "Nintendo",
    "prompt": "Name a game in the mainline Pokémon RPG series. Name one version, not a pair.",
    "icePrompt": "Nefndu leik úr aðalseríu Pokémon. Eitt heiti, ekki par.",
    "raw": "Pokémon Red~Red\nPokémon Blue~Blue\nPokémon Yellow~Yellow\nPokémon Gold~Gold\nPokémon Silver~Silver\nPokémon Crystal~Crystal\nPokémon Ruby~Ruby\nPokémon Sapphire~Sapphire\nPokémon Emerald~Emerald\nPokémon Diamond~Diamond\nPokémon Pearl~Pearl\nPokémon Platinum~Platinum\nPokémon Black~Black\nPokémon White~White\nPokémon Black 2~Black 2\nPokémon White 2~White 2\nPokémon X~X\nPokémon Y~Y\nPokémon Sun~Sun\nPokémon Moon~Moon\nPokémon Ultra Sun~Ultra Sun\nPokémon Ultra Moon~Ultra Moon\nPokémon Sword~Sword\nPokémon Shield~Shield\nPokémon Scarlet~Scarlet\nPokémon Violet~Violet\nPokémon FireRed~FireRed\nPokémon LeafGreen~LeafGreen\nPokémon HeartGold~HeartGold\nPokémon SoulSilver~SoulSilver\nPokémon Omega Ruby~Omega Ruby\nPokémon Alpha Sapphire~Alpha Sapphire\nPokémon Let’s Go Pikachu~Lets Go Pikachu\nPokémon Let’s Go Eevee~Lets Go Eevee\nPokémon Brilliant Diamond~Brilliant Diamond\nPokémon Shining Pearl~Shining Pearl\nPokémon Legends Arceus~Legends Arceus\nPokémon Legends Z-A~Legends ZA\nPokémon Green~Green"
  },
  {
    "theme": "culture",
    "en": "Albums",
    "is": "Plötur",
    "prompt": "Name a studio album by David Bowie.",
    "icePrompt": "Nefndu stúdíóplötu eftir David Bowie.",
    "raw": "The Rise and Fall of Ziggy Stardust and the Spiders from Mars~Ziggy Stardust\nHunky Dory\nLow\nHeroes\nBlackstar\nLet’s Dance\nAladdin Sane\nStation to Station\nDiamond Dogs\nYoung Americans\nSpace Oddity~David Bowie 1969\nThe Man Who Sold the World\nScary Monsters and Super Creeps~Scary Monsters\nLodger\nPin Ups\nTonight\nNever Let Me Down\nBlack Tie White Noise\nThe Buddha of Suburbia\nOutside~1 Outside\nEarthling\nHours\nHeathen\nReality\nThe Next Day\nDavid Bowie~David Bowie 1967"
  },
  {
    "theme": "culture",
    "en": "Pixar",
    "is": "Pixar",
    "prompt": "Name a feature film made by Pixar.",
    "icePrompt": "Nefndu kvikmynd í fullri lengd frá Pixar.",
    "raw": "Toy Story\nFinding Nemo\nMonsters Inc\nThe Incredibles\nCars\nUp\nWALL-E\nRatatouille\nInside Out\nCoco\nA Bug’s Life\nToy Story 2\nToy Story 3\nToy Story 4\nCars 2\nCars 3\nBrave\nMonsters University\nFinding Dory\nThe Good Dinosaur\nIncredibles 2\nOnward\nSoul\nLuca\nTurning Red\nLightyear\nElemental\nInside Out 2\nElio\nHoppers"
  },
  {
    "theme": "culture",
    "en": "Languages",
    "is": "Forritunarmál",
    "prompt": "Name a programming language. Markup and style-sheet languages don’t count.",
    "icePrompt": "Nefndu forritunarmál. Mörkunar- og stílamál teljast ekki með.",
    "raw": "Python\nJavaScript~JS\nJava\nC\nC++~CPP\nC#~C Sharp~CSharp\nRust\nGo~Golang\nTypeScript~TS\nRuby\nPHP\nSwift\nKotlin\nLua\nR\nMATLAB\nSQL\nAssembly~ASM\nHaskell\nOCaml\nF#~F Sharp\nVisual Basic~VB\nVBA\nPerl\nDart\nElixir\nErlang\nClojure\nCommon Lisp\nScheme\nRacket\nPascal\nDelphi\nFortran\nCOBOL\nAda\nProlog\nSmalltalk\nJulia\nZig\nNim\nCrystal\nD\nV\nOdin\nMojo\nForth\nAPL\nJ\nK\nBash\nPowerShell\nTcl\nAwk\nScratch\nLogo\nQBasic\nBASIC\nActionScript\nObjective-C~ObjC\nRaku\nSolidity\nMove\nCOQ~Rocq\nLean\nIdris"
  },
  {
    "theme": "sport",
    "en": "Summer Olympics",
    "is": "Sumarólympíuleikar",
    "prompt": "Name a sport on the programme at Paris 2024.",
    "icePrompt": "Nefndu íþrótt sem var á dagskrá á Ólympíuleikunum í París 2024.",
    "raw": "Athletics~track and field|frjálsar íþróttir\nSwimming|sund\nFootball~soccer|fótbolti~knattspyrna\nBasketball|körfubolti\nGymnastics|fimleikar\nTennis|tennis\nBoxing|box~hnefaleikar\nCycling|hjólreiðar\nSkateboarding|hjólabretti\nSurfing|brimbretti\nHandball|handbolti\nVolleyball|blak\nJudo|júdó\nWrestling|glíma\nFencing|skylmingar\nTable tennis|borðtennis\nGolf|golf\nRowing|róður\nSailing|siglingar\nHockey~field hockey|landhokkí\nBadminton|badminton\nArchery|bogfimi\nEquestrian|hestaíþróttir\nTaekwondo\nWeightlifting|lyftingar\nTriathlon|þríþraut\nModern pentathlon|nútímafimmtarþraut\nCanoeing~canoe|kanó\nShooting|skotfimi\nRugby sevens~rugby|ruðningur\nSport climbing~climbing|klifur\nBreaking~breakdance|breikdans\nWater polo|sundknattleikur\nDiving|dýfingar\nArtistic swimming|listsund"
  },
  {
    "theme": "sport",
    "en": "Basketball",
    "is": "Körfubolti",
    "prompt": "Name an NBA team. Nicknames count.",
    "icePrompt": "Nefndu NBA-lið. Gælunöfn teljast með.",
    "raw": "Los Angeles Lakers~Lakers\nBoston Celtics~Celtics\nChicago Bulls~Bulls\nGolden State Warriors~Warriors\nNew York Knicks~Knicks\nMiami Heat~Heat\nDallas Mavericks~Mavericks~Mavs\nSan Antonio Spurs~Spurs\nMilwaukee Bucks~Bucks\nDenver Nuggets~Nuggets\nPhoenix Suns~Suns\nPhiladelphia 76ers~Sixers~76ers\nHouston Rockets~Rockets\nToronto Raptors~Raptors\nCleveland Cavaliers~Cavs~Cavaliers\nBrooklyn Nets~Nets\nLos Angeles Clippers~Clippers\nOklahoma City Thunder~Thunder~OKC\nMinnesota Timberwolves~Timberwolves~Wolves\nMemphis Grizzlies~Grizzlies\nSacramento Kings~Kings\nPortland Trail Blazers~Blazers\nUtah Jazz~Jazz\nAtlanta Hawks~Hawks\nOrlando Magic~Magic\nNew Orleans Pelicans~Pelicans~Pels\nCharlotte Hornets~Hornets\nIndiana Pacers~Pacers\nDetroit Pistons~Pistons\nWashington Wizards~Wizards"
  },
  {
    "theme": "sport",
    "en": "European football",
    "is": "Evrópskur fótbolti",
    "prompt": "Name a club that won the European Cup or men’s Champions League through 2024.",
    "icePrompt": "Nefndu lið sem vann Evrópubikar meistaraliða eða Meistaradeild karla til og með 2024.",
    "raw": "Real Madrid~Real\nBarcelona~Barca~FC Barcelona\nBayern Munich~Bayern\nLiverpool\nManchester United~Man United\nAC Milan~Milan\nInter Milan~Inter~Internazionale\nJuventus~Juve\nChelsea\nManchester City~Man City\nAjax\nBorussia Dortmund~Dortmund\nBenfica\nPorto~FC Porto\nCeltic\nNottingham Forest~Forest\nAston Villa\nMarseille~Olympique Marseille\nHamburg~Hamburger SV~HSV\nPSV Eindhoven~PSV\nFeyenoord\nSteaua București~Steaua\nRed Star Belgrade~Crvena Zvezda"
  },
  {
    "theme": "sport",
    "en": "World Cups",
    "is": "Heimsmeistarakeppnir",
    "prompt": "Name a country that hosted at least one game at a men’s football World Cup through 2022.",
    "icePrompt": "Nefndu land sem hélt að minnsta kosti einn leik á HM karla í fótbolta til og með 2022.",
    "raw": "Brazil|Brasilía\nGermany~West Germany|Þýskaland~Vestur-Þýskaland\nFrance|Frakkland\nItaly|Ítalía\nEngland|England\nSpain|Spánn\nArgentina|Argentína\nMexico|Mexíkó\nUnited States~USA|Bandaríkin\nJapan\nSouth Korea~Korea Republic|Suður-Kórea\nSouth Africa|Suður-Afríka\nRussia|Rússland\nQatar|Katar\nUruguay|Úrúgvæ\nSweden|Svíþjóð\nSwitzerland|Sviss\nChile|Síle"
  },
  {
    "theme": "sport",
    "en": "Motorsport",
    "is": "Akstursíþróttir",
    "prompt": "Name a Formula 1 World Drivers’ Champion who had already won a title by the end of 2024.",
    "icePrompt": "Nefndu ökumann sem var orðinn heimsmeistari í Formúlu 1 fyrir lok árs 2024.",
    "raw": "Michael Schumacher~Schumacher\nLewis Hamilton~Hamilton\nMax Verstappen~Verstappen\nAyrton Senna~Senna\nSebastian Vettel~Vettel\nAlain Prost~Prost\nFernando Alonso~Alonso\nNiki Lauda~Lauda\nJuan Manuel Fangio~Fangio\nJackie Stewart~Stewart\nJim Clark~Clark\nNelson Piquet~Piquet\nMika Häkkinen~Häkkinen\nKimi Räikkönen~Räikkönen\nNico Rosberg\nKeke Rosberg\nJenson Button~Button\nNigel Mansell~Mansell\nDamon Hill\nGraham Hill\nJacques Villeneuve~Villeneuve\nAlan Jones\nJody Scheckter~Scheckter\nMario Andretti~Andretti\nJames Hunt~Hunt\nEmerson Fittipaldi~Fittipaldi\nJochen Rindt~Rindt\nDenny Hulme~Hulme\nJack Brabham~Brabham\nJohn Surtees~Surtees\nPhil Hill\nMike Hawthorn~Hawthorn\nAlberto Ascari~Ascari\nGiuseppe Farina~Farina"
  },
  {
    "theme": "sport",
    "en": "Chess",
    "is": "Skák",
    "prompt": "Name a player who held the undisputed open world chess title, through 2024.",
    "icePrompt": "Nefndu skákmann sem var óumdeildur heimsmeistari í opnum flokki til og með 2024.",
    "raw": "Magnus Carlsen~Carlsen\nGarry Kasparov~Kasparov\nBobby Fischer~Fischer\nAnatoly Karpov~Karpov\nViswanathan Anand~Vishy Anand~Anand\nVladimir Kramnik~Kramnik\nDing Liren~Ding\nGukesh Dommaraju~Gukesh\nMikhail Tal~Tal\nMikhail Botvinnik~Botvinnik\nTigran Petrosian~Petrosian\nBoris Spassky~Spassky\nVasily Smyslov~Smyslov\nAlexander Alekhine~Alekhine\nJosé Raúl Capablanca~Capablanca\nEmanuel Lasker~Lasker\nWilhelm Steinitz~Steinitz\nMax Euwe~Euwe"
  },
  {
    "theme": "science",
    "en": "Geometry",
    "is": "Rúmfræði",
    "prompt": "Name a polygon by its number of sides (3 through 20).",
    "icePrompt": "Nefndu marghyrning með þremur til tuttugu hliðum.",
    "raw": "Triangle|þríhyrningur\nQuadrilateral~tetragon|ferhyrningur\nPentagon|fimmhyrningur\nHexagon|sexhyrningur\nHeptagon~septagon|sjöhyrningur\nOctagon|átthyrningur\nNonagon~enneagon|níhyrningur\nDecagon|tíhyrningur\nHendecagon~undecagon|ellefuhyrningur\nDodecagon|tólfhyrningur\nTridecagon|þrettánhyrningur\nTetradecagon|fjórtánhyrningur\nPentadecagon|fimmtánhyrningur\nHexadecagon|sextánhyrningur\nHeptadecagon|sautjánhyrningur\nOctadecagon|átjánhyrningur\nEnneadecagon~nonadecagon|nítjánhyrningur\nIcosagon|tuttuguhyrningur"
  },
  {
    "theme": "science",
    "en": "Star names",
    "is": "Stjörnur",
    "prompt": "Name a star visible to the naked eye from somewhere on Earth. The Sun counts.",
    "icePrompt": "Nefndu stjörnu sem sést með berum augum einhvers staðar á jörðinni. Sólin telst með.",
    "raw": "Sun~Sol|sólin~sól\nSirius|Síríus\nPolaris|Pólstjarnan\nBetelgeuse\nRigel\nVega\nAltair\nDeneb\nArcturus\nAldebaran\nAntares\nProcyon\nCapella\nCanopus\nAlpha Centauri~Rigil Kentaurus\nHadar~Beta Centauri\nAchernar\nFomalhaut\nSpica\nPollux\nCastor\nRegulus\nBellatrix\nAlnilam\nAlnitak\nMintaka\nSaiph\nDubhe\nMerak\nPhecda\nMegrez\nAlioth\nMizar\nAlkaid\nAlcor\nSchedar\nCaph\nRuchbah\nSegin\nAlgol\nMirfak\nAlpheratz\nMirach\nAlmach\nMarkab\nScheat\nEnif\nAlgenib\nHamal\nSheratan\nZubenelgenubi\nZubeneschamali\nSabik\nRasalhague\nKaus Australis\nNunki\nShaula\nLesath\nDschubba\nSargas\nKochab\nPherkad\nEltanin\nRastaban\nThuban\nAlrescha\nMenkalinan\nAdhara\nWezen\nMirzam\nGacrux\nAcrux\nMimosa\nMiaplacidus\nAvior"
  },
  {
    "theme": "science",
    "en": "Spaceflight",
    "is": "Geimferðir",
    "prompt": "Name an astronaut who flew on a crewed Apollo mission.",
    "icePrompt": "Nefndu geimfara sem fór í mannaða Apollo-ferð.",
    "raw": "Neil Armstrong~Armstrong\nBuzz Aldrin~Aldrin\nMichael Collins\nJim Lovell~Lovell\nFred Haise~Haise\nJack Swigert~Swigert\nAlan Shepard~Shepard\nEdgar Mitchell~Mitchell\nStuart Roosa~Roosa\nPete Conrad~Conrad\nAlan Bean~Bean\nRichard Gordon\nDavid Scott\nJames Irwin~Irwin\nAlfred Worden~Worden\nJohn Young\nCharles Duke~Duke\nKen Mattingly~Mattingly\nGene Cernan~Cernan\nHarrison Schmitt~Schmitt\nRonald Evans\nThomas Stafford~Stafford\nFrank Borman~Borman\nWilliam Anders~Anders\nJames McDivitt~McDivitt\nDavid Scott\nRussell Schweickart~Schweickart\nWally Schirra~Schirra\nDonn Eisele~Eisele\nWalter Cunningham~Cunningham"
  },
  {
    "theme": "science",
    "en": "Vitamins",
    "is": "Vítamín",
    "prompt": "Name one of the 13 essential human vitamins, by letter or full name.",
    "icePrompt": "Nefndu eitt af 13 lífsnauðsynlegum vítamínum, með bókstaf eða fullu heiti.",
    "raw": "Vitamin A~A~retinol|A-vítamín\nVitamin C~C~ascorbic acid|C-vítamín~askorbínsýra\nVitamin D~D~calciferol|D-vítamín\nVitamin E~E~tocopherol|E-vítamín\nVitamin K~K|K-vítamín\nVitamin B12~B12~cobalamin|B12-vítamín~kóbalamín\nVitamin B6~B6~pyridoxine|B6-vítamín\nVitamin B9~B9~folate~folic acid|fólínsýra\nVitamin B1~B1~thiamine|tíamín\nVitamin B2~B2~riboflavin|ríbóflavín\nVitamin B3~B3~niacin|níasín\nVitamin B5~B5~pantothenic acid|pantóþensýra\nVitamin B7~B7~biotin|bíótín"
  },
  {
    "theme": "local",
    "en": "Icelandic rivers",
    "is": "Ár á Íslandi",
    "prompt": "Name a river in Iceland.",
    "icePrompt": "Nefndu á á Íslandi.",
    "raw": "Þjórsá\nÖlfusá\nHvítá\nJökulsá á Fjöllum\nSkjálfandafljót\nLaxá\nBlanda\nJökulsá á Dal~Jökla\nMarkarfljót\nSkaftá\nKúðafljót\nFnjóská\nHéraðsvötn\nNorðurá\nLangá\nElliðaár~Elliðaá\nKorpa~Úlfarsá\nFossá\nHólmsá\nRangá\nVestari Rangá~Ytri-Rangá\nEystri Rangá\nLeirá\nKaldá\nDjúpá\nSog\nTungnaá\nDalsá\nMúlakvísl\nVarmá\nVatnsdalsá\nVíðidalsá\nHrútafjarðará\nLagarfljót\nSelá\nHofsá\nVesturdalsá\nLónsá\nBreiðdalsá\nBúlandsá\nFremri Laxá"
  },
  {
    "theme": "local",
    "en": "The Westfjords",
    "is": "Vestfirðir",
    "prompt": "Name a town or village in the Westfjords.",
    "icePrompt": "Nefndu bæ eða þorp á Vestfjörðum.",
    "raw": "Ísafjörður\nPatreksfjörður\nBolungarvík\nHólmavík\nSuðureyri\nFlateyri\nÞingeyri\nBíldudalur~Bildudalur\nTálknafjörður\nSúðavík\nDrangsnes\nReykhólar\nNorðurfjörður\nHnífsdalur\nKróksfjarðarnes\nBorðeyri"
  },
  {
    "theme": "local",
    "en": "North Iceland",
    "is": "Norðurland",
    "prompt": "Name a town or village in North Iceland.",
    "icePrompt": "Nefndu bæ eða þorp á Norðurlandi.",
    "raw": "Akureyri\nHúsavík\nSauðárkrókur\nSiglufjörður\nDalvík\nBlönduós\nÓlafsfjörður\nÞórshöfn\nRaufarhöfn\nGrenivík\nHofsós\nVarmahlíð\nHvammstangi\nSkagaströnd\nKópasker\nHrísey\nHauganes\nÁrskógssandur\nSvalbarðseyri\nLaugarbakki\nLaugar\nReykjahlíð~Mývatn\nHjalteyri"
  },
  {
    "theme": "local",
    "en": "East Iceland",
    "is": "Austurland",
    "prompt": "Name a town or village in East Iceland.",
    "icePrompt": "Nefndu bæ eða þorp á Austurlandi.",
    "raw": "Egilsstaðir\nSeyðisfjörður\nNeskaupstaður\nEskifjörður\nReyðarfjörður\nFáskrúðsfjörður\nVopnafjörður\nDjúpivogur\nStöðvarfjörður\nBreiðdalsvík\nBorgarfjörður eystri~Bakkagerði\nFellabær\nEiðar\nHallormsstaður"
  },
  {
    "theme": "local",
    "en": "South Iceland",
    "is": "Suðurland",
    "prompt": "Name a town or village in South Iceland, excluding the Reykjanes peninsula.",
    "icePrompt": "Nefndu bæ eða þorp á Suðurlandi. Reykjanesskagi telst ekki með.",
    "raw": "Selfoss\nHveragerði\nVestmannaeyjabær~Vestmannaeyjar\nHella\nHvolsvöllur\nVík í Mýrdal~Vík\nHöfn~Höfn í Hornafirði\nKirkjubæjarklaustur~Klaustur\nEyrarbakki\nStokkseyri\nÞorlákshöfn\nLaugarvatn\nFlúðir\nReykholt í Biskupstungum~Reykholt\nSólheimar\nÁrnes\nBrautarholt\nLaugarás"
  },
  {
    "theme": "local",
    "en": "West Iceland",
    "is": "Vesturland",
    "prompt": "Name a town or village in the West Iceland region, not the Westfjords.",
    "icePrompt": "Nefndu bæ eða þorp á Vesturlandi. Vestfirðir teljast ekki með.",
    "raw": "Akranes\nBorgarnes\nStykkishólmur\nÓlafsvík\nGrundarfjörður\nBúðardalur\nBifröst\nArnarstapi\nHellnar\nHellissandur\nRif\nHvanneyri\nReykholt í Borgarfirði~Reykholt\nKleppjárnsreykir\nVarmaland"
  },
  {
    "theme": "table",
    "en": "Beans and lentils",
    "is": "Baunir og linsur",
    "prompt": "Name a pulse or a bean eaten as a legume. Varieties count.",
    "icePrompt": "Nefndu baun eða linsu. Afbrigði teljast með.",
    "raw": "Chickpea~garbanzo|kjúklingabaun\nLentil|linsa\nKidney bean|nýrnabaun\nBlack bean|svört baun\nPinto bean\nButter bean~lima bean\nBroad bean~fava bean\nPea|erta\nSoybean|sojabaun\nMung bean\nAdzuki bean\nCannellini bean\nNavy bean\nGreat Northern bean\nBorlotti bean~cranberry bean\nPigeon pea\nBlack-eyed pea~cowpea\nUrad dal~black gram\nHorse gram\nMoth bean\nLupin bean\nTepary bean\nPuy lentil\nBeluga lentil\nRed lentil|rauð linsa\nBrown lentil|brún linsa"
  },
  {
    "theme": "table",
    "en": "Italian desserts",
    "is": "Ítalskir eftirréttir",
    "prompt": "Name a dessert or sweet pastry from Italy.",
    "icePrompt": "Nefndu ítalskan eftirrétt eða sætt bakkelsi.",
    "raw": "Tiramisu\nGelato\nPanna cotta\nCannoli~cannolo\nAffogato\nPanettone\nPandoro\nZabaglione~zabaione\nSemifreddo\nGranita\nCassata\nSfogliatella\nBomboloni~bombolone\nZeppole~zeppola\nMaritozzo\nBabà~baba\nPastiera\nTorta caprese\nTorta della nonna\nCantucci~cantuccini\nAmaretti~amaretto biscuits\nBaci di dama\nPanforte\nRicciarelli\nStruffoli\nCartellate\nSeadas~sebadas\nTorrone\nZuppa inglese\nBonet~bunet"
  },
  {
    "theme": "table",
    "en": "Japanese food",
    "is": "Japanskur matur",
    "prompt": "Name a Japanese noodle dish or a type of noodle used in Japanese cooking.",
    "icePrompt": "Nefndu japanskan núðlurétt eða núðlutegund sem er notuð í japanskri matseld.",
    "raw": "Ramen\nUdon\nSoba\nYakisoba\nSomen\nHiyamugi\nShirataki\nHarusame\nTonkotsu ramen\nShoyu ramen\nMiso ramen\nShio ramen\nTsukemen\nAbura soba\nTantanmen\nChampon\nSara udon\nKitsune udon\nTempura udon\nCurry udon\nZaru soba\nKake soba\nToshikoshi soba\nOkinawa soba\nHōtō~hoto\nKishimen\nHiyashi chūka"
  },
  {
    "theme": "culture",
    "en": "Studio Ghibli",
    "is": "Studio Ghibli",
    "prompt": "Name a feature film made by Studio Ghibli.",
    "icePrompt": "Nefndu kvikmynd í fullri lengd frá Studio Ghibli.",
    "raw": "Spirited Away\nMy Neighbor Totoro~My Neighbour Totoro~Totoro\nHowl’s Moving Castle\nPrincess Mononoke\nPonyo\nKiki’s Delivery Service\nGrave of the Fireflies\nCastle in the Sky~Laputa\nThe Wind Rises\nThe Boy and the Heron\nThe Tale of the Princess Kaguya\nWhisper of the Heart\nArrietty~The Secret World of Arrietty\nThe Cat Returns\nPorco Rosso\nOnly Yesterday\nPom Poko\nFrom Up on Poppy Hill\nWhen Marnie Was There\nTales from Earthsea\nOcean Waves\nMy Neighbors the Yamadas\nThe Red Turtle\nEarwig and the Witch"
  },
  {
    "theme": "culture",
    "en": "Shakespeare",
    "is": "Shakespeare",
    "prompt": "Name a play attributed to William Shakespeare.",
    "icePrompt": "Nefndu leikrit sem er eignað William Shakespeare.",
    "raw": "Hamlet\nRomeo and Juliet\nMacbeth\nOthello\nKing Lear\nA Midsummer Night’s Dream\nThe Tempest\nMuch Ado About Nothing\nJulius Caesar\nTwelfth Night\nThe Merchant of Venice\nAs You Like It\nRichard III\nRichard II\nHenry V\nThe Taming of the Shrew\nThe Comedy of Errors\nThe Winter’s Tale\nMeasure for Measure\nTitus Andronicus\nAntony and Cleopatra\nCoriolanus\nCymbeline\nTroilus and Cressida\nAll’s Well That Ends Well\nThe Two Gentlemen of Verona\nThe Merry Wives of Windsor\nLove’s Labour’s Lost~Loves Labors Lost\nKing John\nPericles~Pericles Prince of Tyre\nTimon of Athens\nThe Two Noble Kinsmen\nHenry VIII\nHenry IV Part 1~Henry IV Part One\nHenry IV Part 2~Henry IV Part Two\nHenry VI Part 1~Henry VI Part One\nHenry VI Part 2~Henry VI Part Two\nHenry VI Part 3~Henry VI Part Three"
  },
  {
    "theme": "sport",
    "en": "Hockey",
    "is": "Íshokkí",
    "prompt": "Name an NHL team as of the 2025–26 season. Nicknames count.",
    "icePrompt": "Nefndu lið sem spilaði í NHL tímabilið 2025–26. Gælunöfn teljast með.",
    "raw": "Toronto Maple Leafs~Maple Leafs\nMontreal Canadiens~Canadiens~Habs\nBoston Bruins~Bruins\nNew York Rangers~Rangers\nDetroit Red Wings~Red Wings\nChicago Blackhawks~Blackhawks\nEdmonton Oilers~Oilers\nVancouver Canucks~Canucks\nColorado Avalanche~Avalanche\nPittsburgh Penguins~Penguins\nTampa Bay Lightning~Lightning\nFlorida Panthers~Panthers\nVegas Golden Knights~Golden Knights\nDallas Stars~Stars\nWashington Capitals~Capitals\nNew Jersey Devils~Devils\nNew York Islanders~Islanders\nPhiladelphia Flyers~Flyers\nCarolina Hurricanes~Hurricanes\nColumbus Blue Jackets~Blue Jackets\nBuffalo Sabres~Sabres\nOttawa Senators~Senators\nCalgary Flames~Flames\nWinnipeg Jets~Jets\nMinnesota Wild~Wild\nSt Louis Blues~Blues\nNashville Predators~Predators\nSeattle Kraken~Kraken\nAnaheim Ducks~Ducks\nLos Angeles Kings~Kings\nSan Jose Sharks~Sharks\nUtah Mammoth~Mammoth"
  },
  {
    "theme": "sport",
    "en": "Winter Olympics",
    "is": "Vetrarólympíuleikar",
    "prompt": "Name a sport or event discipline from the 2022 Beijing Winter Olympics.",
    "icePrompt": "Nefndu íþrótt eða keppnisgrein á Vetrarólympíuleikunum í Peking 2022.",
    "raw": "Ice hockey~hockey|íshokkí\nFigure skating|listskautar\nCurling|krulla\nAlpine skiing|alpagreinar~alpagrein\nCross-country skiing|skíðaganga\nSnowboarding|snjóbretti\nSki jumping|skíðastökk\nBiathlon|skíðaskotfimi\nBobsleigh~bobsled|sleðakeppni\nLuge|rennibrautarsleði\nSkeleton\nSpeed skating|hraðskautar\nShort track speed skating~short track|stuttbraut\nFreestyle skiing|frjálsar skíðagreinar\nNordic combined|norræn tvíkeppni\nSlalom|svig\nGiant slalom|stórsvig\nDownhill|brun\nSuper G|risasvig\nIce dance|ísdans\nHalfpipe|hálfpípa\nSlopestyle\nBig air\nMoguls\nAerials\nSki cross\nSnowboard cross"
  },
  {
    "theme": "sport",
    "en": "Grand Slam tennis",
    "is": "Stórmót í tennis",
    "prompt": "Name a men’s singles champion of Wimbledon in the Open Era, through 2024.",
    "icePrompt": "Nefndu sigurvegara í einliðaleik karla á Wimbledon á opna tímabilinu til og með 2024.",
    "raw": "Roger Federer~Federer\nNovak Djokovic~Djokovic\nRafael Nadal~Nadal\nAndy Murray~Murray\nPete Sampras~Sampras\nBjörn Borg~Borg\nJohn McEnroe~McEnroe\nBoris Becker~Becker\nAndre Agassi~Agassi\nStefan Edberg~Edberg\nJimmy Connors~Connors\nJohn Newcombe~Newcombe\nRod Laver~Laver\nArthur Ashe~Ashe\nStan Smith\nJan Kodeš~Kodes\nMichael Stich~Stich\nRichard Krajicek~Krajicek\nGoran Ivanišević~Ivanisevic\nLleyton Hewitt~Hewitt\nCarlos Alcaraz~Alcaraz\nPat Cash~Cash"
  },
  {
    "theme": "sport",
    "en": "World Cup finalists",
    "is": "Úrslit á HM",
    "prompt": "Name a men’s national team that reached a football World Cup final through 2022.",
    "icePrompt": "Nefndu karlalandslið sem komst í úrslit á HM í fótbolta til og með 2022.",
    "raw": "Brazil|Brasilía\nGermany~West Germany|Þýskaland~Vestur-Þýskaland\nArgentina|Argentína\nFrance|Frakkland\nItaly|Ítalía\nEngland|England\nSpain|Spánn\nUruguay|Úrúgvæ\nNetherlands~Holland|Holland~Niðurlönd\nCroatia|Króatía\nSweden|Svíþjóð\nHungary|Ungverjaland\nCzechoslovakia|Tékkóslóvakía"
  },
  {
    "theme": "sport",
    "en": "Ball games",
    "is": "Boltaleikir",
    "prompt": "Name a sport that uses a ball and a net stretched across the playing area.",
    "icePrompt": "Nefndu íþrótt sem notar bolta og net sem er strengt þvert yfir völlinn.",
    "raw": "Tennis|tennis\nVolleyball|blak\nTable tennis~ping pong|borðtennis\nBeach volleyball|strandblak\nPadel|padel\nPickleball|pickleball\nSepak takraw\nFootvolley\nFistball|hnattspyrna\nBossaball\nNewcomb ball\nThrowball"
  },
  {
    "theme": "science",
    "en": "Jupiter’s moons",
    "is": "Tungl Júpíters",
    "prompt": "Name a natural moon of Jupiter.",
    "icePrompt": "Nefndu tungl Júpíters.",
    "raw": "Europa|Evrópa\nGanymede|Ganýmedes\nIo|Íó\nCallisto|Kallistó\nAmalthea\nHimalia\nElara\nThebe\nMetis\nAdrastea\nThemisto\nLeda\nLysithea\nAnanke\nCarme\nPasiphae\nSinope\nCallirrhoe\nTaygete\nChaldene\nHarpalyke\nKalyke\nIocaste\nErinome\nIsonoe\nPraxidike\nMegaclite\nAutonoe\nThyone\nHermippe\nEurydome\nEuanthe\nEuporie\nOrthosie\nSponde\nKale\nPasithee\nHegemone\nMneme\nAoede\nThelxinoe\nArche\nKallichore\nHelike\nCarpo\nEukelade\nCyllene\nKore\nHerse"
  },
  {
    "theme": "science",
    "en": "Saturn’s moons",
    "is": "Tungl Satúrnusar",
    "prompt": "Name a natural moon of Saturn.",
    "icePrompt": "Nefndu tungl Satúrnusar.",
    "raw": "Titan|Títan\nEnceladus|Enkeladus\nMimas\nIapetus\nDione\nTethys\nRhea\nHyperion\nPhoebe\nJanus\nEpimetheus\nPan\nAtlas\nDaphnis\nPandora\nPrometheus\nHelene\nTelesto\nCalypso\nMethone\nPallene\nAnthe\nAegaeon\nPolydeuces\nYmir\nPaaliaq\nSiarnaq\nTarqeq\nKiviuq\nIjiraq\nAlbiorix\nBebhionn\nErriapus\nTarvos\nSkathi\nSkoll\nHyrrokkin\nBestla\nFornjot\nFenrir\nSurtur\nLoge\nKari\nJarnsaxa\nBergelmir\nSuttungr\nNarvi\nThrymr\nAegir\nGreip"
  },
  {
    "theme": "nature",
    "en": "Pinnipeds",
    "is": "Skepnur af ætt sela",
    "prompt": "Name a seal, sea lion, fur seal, or walrus.",
    "icePrompt": "Nefndu sel, sæljón, loðsel eða rostung.",
    "raw": "Walrus|rostungur\nHarbour seal~harbor seal|landselur\nGrey seal~gray seal|útselur\nHarp seal|vöðuselur\nRinged seal|hringanóri\nBearded seal|kampselur\nHooded seal|blöðruselur\nNorthern elephant seal\nSouthern elephant seal\nWeddell seal\nLeopard seal\nCrabeater seal\nRoss seal\nMediterranean monk seal\nHawaiian monk seal\nRibbon seal\nSpotted seal\nBaikal seal\nCaspian seal\nCalifornia sea lion\nSteller sea lion\nAustralian sea lion\nNew Zealand sea lion\nSouth American sea lion\nGalápagos sea lion\nNorthern fur seal\nAntarctic fur seal\nSubantarctic fur seal\nSouth American fur seal\nGuadalupe fur seal"
  },
  {
    "theme": "nature",
    "en": "Marsupials",
    "is": "Pokadýr",
    "prompt": "Name a living marsupial.",
    "icePrompt": "Nefndu pokadýr sem er ekki útdautt.",
    "raw": "Kangaroo|kengúra\nKoala|kóalabjörn\nWombat|vambi\nTasmanian devil|tasmaníudjöfull\nOpossum|pokarotta\nWallaby\nQuokka\nSugar glider\nNumbat\nBilby\nBandicoot\nQuoll\nDunnart\nAntechinus\nRed kangaroo\nEastern grey kangaroo\nWestern grey kangaroo\nCommon wallaroo\nAgile wallaby\nSwamp wallaby\nTammar wallaby\nBennett’s wallaby\nBrush-tailed rock-wallaby\nGoodfellow’s tree-kangaroo\nLumholtz’s tree-kangaroo\nCommon brushtail possum\nCommon ringtail possum\nLeadbeater’s possum\nMountain pygmy possum\nGreater glider\nFeathertail glider\nVirginia opossum\nWater opossum~yapok\nMonito del monte\nSouthern marsupial mole\nNorthern hairy-nosed wombat\nSouthern hairy-nosed wombat"
  }
];
