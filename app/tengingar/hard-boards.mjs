// Four groups per day, easiest to hardest. Near misses are editorial checks, not accepted answers.
const entries = [
  [
    ['Á veitingastað', 'Matseðill,Pöntun,Þjónn,Reikningur'],
    ['Í stærðfræði', 'Margfeldi,Deiling,Stæða,Jafna'],
    ['Orð yfir ótta', 'Skelfing,Hræðsla,Beygur,Uggur'],
    ['Eins afturábak og áfram', 'Anna,Otto,Radar,Kók'],
    'Margfeldi,Deiling,Jafna,Reikningur',
  ],
   [
    ['Líkamshlutar sem eru líka orð um landslag', 'Háls,Tunga,Hryggur,Öxl', 'Til dæmis fjallsháls, landtunga, fjallshryggur og fjallsöxl.'],
    ['Sortir í spilastokki', 'Hjarta,Tígull,Lauf,Spaði'],
    ['Hlutar af tré', 'Rót,Stofn,Grein,Börkur'],
    ['Fornöfn sem byrja á dýraheiti', 'Hrafnhildur,Úlfar,Svanhildur,Björnólfur', 'Hrafn, úlfur, svanur og björn.'],
    'Lauf,Rót,Stofn,Grein',
  ],
  [
    ['Í hesthúsi', 'Hnakkur,Beisli,Taumur,Stallur'],
    ['Að falla', 'Hrapa,Detta,Hníga,Steypast'],
    ['Borðbúnaður', 'Diskur,Gaffall,Hnífur,Glas'],
    ['Má bæta „haus“ aftan við', 'Skrúfu,Lamba,Nagla,Kál', 'Skrúfuhaus, lambahaus, naglahaus og kálhaus.'],
  ],
  [
    ['Að tala lágt', 'Hvísla,Muldra,Mumla,Tauta'],
    ['Takkar á tölvulyklaborði', 'Bil,Enter,Escape,Tab'],
    ['Hljóðfæri sem slegið er á', 'Tromma,Þríhorn,Píanó,Gong'],
    ['Verða að öðru orði afturábak', 'Rás,Líf,Lás,Sal', 'Sár, fíl, sál og las.'],
  ],
  [
    ['Að hreinsa', 'Skrúbba,Þvo,Sópa,Þurrka'],
    ['Íslensk hljómsveitarnöfn', 'GusGus,Mammút,Kaleo,Hjaltalín'],
    ['Dýr með rana eða langt trýni', 'Fíll,Tapír,Svín,Mauræta'],
    ['Má bæta „skot“ aftan við', 'Mark,Byssu,Hliðar,Inn', 'Markskot, byssuskot, hliðarskot og innskot.'],
    'Fíll,Tapír,Mauræta,Mammút',
  ],
  [
    ['Það sem má setja á höfuðið', 'Derhúfa,Ennisband,Hjálmur,Hárkolla'],
    ['Spyrnur í fótbolta', 'Aukaspyrna,Markspyrna,Vítaspyrna,Hornspyrna'],
    ['Mælieiningar', 'Metri,Lítri,Gramm,Sekúnda'],
    ['Má bæta „réttur“ aftan við', 'Aðal,Eftir,Einka,Fisk', 'Aðalréttur, eftirréttur, einkaréttur og fiskréttur.'],
  ],
  [
    ['Að fara hægt', 'Læðast,Silast,Tipla,Mjakast'],
    ['Getur lokað fyrir vatn', 'Stífla,Loki,Tappi,Krani'],
    ['Vatnsföll á Íslandi', 'Blanda,Elliðaár,Ölfusá,Þjórsá'],
    ['Kvenmannsnöfn sem merkja líka annað', 'Rós,Perla,Bára,Björk', 'Blóm, perla, alda og tré.'],
  ],
  [
    ['Að fara með ósannindi', 'Ljúga,Skrökva,Fibba,Skálda'],
    ['Má skrifa á', 'Tafla,Spjald,Blað,Miði'],
    ['Skákmenn', 'Riddari,Drottning,Kóngur,Biskup'],
    ['Ný orð með „ó“ fremst', 'Friður,Samkomulag,Læti,Happ', 'Ófriður, ósamkomulag, ólæti og óhapp.'],
    'Kóngur,Drottning,Riddari,Tafla',
  ],
  [
    ['Við ströndina', 'Bakki,Strönd,Vík,Sker'],
    ['Á tónleikum', 'Upphitun,Hlé,Uppklapp,Aukalag'],
    ['Í tölvuleik', 'Líf,Stig,Borð,Vista'],
    ['Ný orð með „knatt“ fremst', 'Spyrna,Bolti,Hús,Völlur', 'Knattspyrna, knattbolti, knatthús og knattvöllur.'],
    'Líf,Stig,Borð,Hlé',
  ],
  [
    ['Stjörnumerki sem eru dýr', 'Ljón,Krabbi,Sporðdreki,Naut'],
    ['Stjörnumerki sem eru ekki dýr', 'Vog,Tvíburar,Meyja,Vatnsberi'],
    ['Hlutar á hjóli', 'Sveif,Teinn,Keðja,Dempari'],
    ['Ný orð með „sjó“ fremst', 'Veiki,Maður,Slys,Dýpi', 'Sjóveiki, sjómaður, sjóslys og sjódýpi.'],
    'Ljón,Krabbi,Sporðdreki,Vatnsberi',
  ],
 [
    ['Í verkfærakassa', 'Sög,Hamar,Málband,Hallamál'],
    ['Má nota til að lýsa upp', 'Kerti,Viti,Lampi,Vasaljós'],
    ['Á jakkafötum', 'Boðungur,Vasi,Ermi,Hnappur'],
    ['Ný orð með „gler“ fremst', 'Augu,Hús,Kúla,Brot', 'Gleraugu, glerhús, glerkúla og glerbrot.'],
  ],
];

export const hardBoards = entries.map(([yellow, green, blue, purple]) =>
  [yellow, green, blue, purple].map(([name, list, note]) => ({
    name, words: list.split(','), ...(note ? { note } : {}),
  })),
);
export const nearMisses = entries.map((entry) => entry[4]?.split(',') ?? null);
