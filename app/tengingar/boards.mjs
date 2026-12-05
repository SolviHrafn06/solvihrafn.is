// Easier groups first; every board has four distinct words per group.
const definitions = [
  'Sitrusávextir:Appelsína,Sítróna,Límóna,Mandarína|Boltaíþróttir:Handbolti,Blak,Tennis,Körfubolti|Fuglar:Hrafn,Ugla,Þröstur,Lóa|Getur verið úr gleri:Gluggi,Vasi,Krukka,Spegill',
  'Árstíðir:Vor,Sumar,Haust,Vetur|Aðferðir við eldamennsku:Steikja,Sjóða,Baka,Grilla|Hljóðfæri með strengjum:Gítar,Hörpa,Fiðla,Bassi|Getur komið á eftir „sólar“:lag,upprás,hringur,vörn',
  'Íslensk fjöll:Esja,Hekla,Herðubreið,Keilir|Hringlaga matur:Pítsa,Pönnukaka,Kleinuhringur,Flatkaka|Föt:Blússa,Vesti,Peysa,Buxur|Getur komið á undan „bolti“:Fót,Hand,Karfa,Tennis',
  'Í pennaveski:Blýantur,Strokleður,Reglustika,Yddari|Í sjónum:Þorskur,Ýsa,Steinbítur,Lúða|Rafhljómsveitarhljóðfæri:Rafgítar,Rafbassi,Hljómborð,Trommusett|Getur komið á eftir „fjall“:ganga,vegur,garður,hjól',
  'Dýr með hófa:Hestur,Asni,Kýr,Geit|Bæir og borgir á Íslandi:Reykjavík,Akureyri,Keflavík,Selfoss|Oft prjónað:Sokkur,Vettlingur,Trefill,Lopapeysa|Getur komið á eftir „bók“:safn,búð,merki,band',
  'Dót á baðherbergi:Tannbursti,Sápa,Handklæði,Sjampó|Litir:Grænn,Blár,Gulur,Rauður|Nótnanöfn:Do,Re,Mi,Fa|Getur komið á eftir „ís“:björn,land,flaga,búð',
  'Leiðir til að ferðast:Ferja,Rúta,Lest,Flugvél|Leikir með spilum:Ólsen,Veiðimaður,Brids,Póker|Hlutar úr tré:Rót,Stofn,Grein,Lauf|Getur komið á eftir „snjó“:karl,bolti,flóð,bretti',
  'Bíómyndir um dýr:Jaws,Ljónakóngurinn,Kung Fu Panda,Stuart Little|Tegundir af dansi:Vals,Tangó,Salsa,Samba|Svæði sem sjást á landakorti:Eyja,Nes,Fjörður,Skagi|Getur komið á eftir „tón“:list,leikar,hæð,skáld',
  'Hnetur:Heslihneta,Valhneta,Kasjúhneta,Pistasía|Réttir úr fiski:Plokkfiskur,Fiskibollur,Fiskisúpa,Fiskistangir|Í bílnum:Stýri,Gírstöng,Handbremsa,Hraðamælir|Getur komið á eftir „hús“:dýr,gögn,næði,þak',
  'Goð úr norrænni goðafræði:Óðinn,Þór,Frigg,Freyr|Hlutar af skó:Reimar,Sóli,Hæll,Tunga|Tegundir af kökum:Skúffukaka,Súkkulaðikaka,Marengsterta,Gulrótarkaka|Getur komið á eftir „veður“:fréttir,spá,stofa,far',
  'Tegundir af skýjum:Klósigar,Bólstrar,Flákaský,Blikuský|Hlutar á hjóli:Keðja,Stell,Gjarðir,Pedalar|Í eldhúsinu:Sleif,Þeytari,Sigti,Rifjárn|Getur komið á eftir „eld“:spýta,hús,flaug,fjall',
  'Föt fyrir vont veður:Regnjakki,Stígvél,Pollabuxur,Ullarsokkar|Krydd:Kanill,Negull,Engifer,Kardimommur|Sortir í spilastokki:Hjarta,Tígull,Lauf,Spaði|Getur komið á eftir „vatns“:glas,brúsi,borð,beri',
  'Rafeindatæki:Útvarp,Sjónvarp,Tölva,Spjaldtölva|Drykkir:Kakó,Te,Safi,Kaffi|Leikföng:Kubbar,Skopparabolti,Brúða,Jójó|Getur komið á eftir „músar“:gildra,motta,bendill,hnappur',
  'Nöfn á plánetum:Mars,Júpíter,Satúrnus,Neptúnus|Vetraríþróttir:Skíðaganga,Skautahlaup,Íshokkí,Krulla|Búðir:Bónus,Krónan,Nettó,Hagkaup|Getur komið á eftir „stjörnu“:kort,merki,hröp,kíki',
];

export const boards = definitions.map((entry) => entry.split('|').map((group) => {
  const [name, list] = group.split(':');
  return { name, words: list.split(',') };
}));