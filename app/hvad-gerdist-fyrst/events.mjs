const iceland = 'https://www.government.is/library/01-Ministries/Ministry-for-Foreign-Affairs/PDF-skjol/Diplomatic-Handbook/Diplomatic%20Handbook%20WEB_09-2-22.pdf#page=47';
const nintendo = 'https://www.nintendo.co.jp/corporate/en/history/index.html';
const apple = 'https://computerhistory.org/apple-timeline/';
const event = (id, year, text, source) => ({ id, year, text, source });

// Keep IDs, years, and pool order stable once published.
export const pools = [
  [
    event('fullveldi',1918,'Ísland verður fullvalda ríki.',iceland),
    event('lydveldi',1944,'Lýðveldið Ísland er stofnað á Þingvöllum.',iceland),
    event('laxness',1955,'Halldór Laxness hlýtur Nóbelsverðlaun í bókmenntum.','https://www.nobelprize.org/prizes/literature/1955/laxness/facts/'),
    event('surtsey',1963,'Gos hefst þar sem Surtsey myndast.','https://whc.unesco.org/en/list/1267'),
    event('hringvegur',1974,'Hringvegurinn er formlega opnaður.','https://wp-beta.vegagerdin.is/wp-content/uploads/2024/09/veg_frkfr-2024-4-september_vef.pdf#page=7'),
    event('vigdis',1980,'Vigdís Finnbogadóttir er kjörin forseti Íslands.','https://www.forseti.is/embaettid/fyrri-forsetar'),
    event('harpa',2011,'Harpa er formlega opnuð.','https://www.harpa.is/en/history'),
  ], [
    event('famicom',1983,'Nintendo gefur Famicom út í Japan.',nintendo),
    event('gameboy',1989,'Fyrsta Game Boy kemur út.',nintendo),
    event('psone',1994,'Fyrsta PlayStation kemur út í Japan.','https://www.playstation.com/en-us/playstation-history/1994-ps-one/'),
    event('n64',1996,'Nintendo 64 kemur fyrst út.',nintendo),
    event('ds',2004,'Nintendo DS kemur fyrst út.',nintendo),
    event('wii',2006,'Nintendo Wii kemur fyrst út.',nintendo),
    event('switch',2017,'Fyrsta Nintendo Switch kemur út.',nintendo),
  ], [
    event('revolver',1966,'Bítlarnir gefa út Revolver.','https://www.thebeatles.com/revolver'),
    event('abbey',1969,'Bítlarnir gefa út Abbey Road.','https://www.thebeatles.com/abbey-road'),
    event('letitbe',1970,'Bítlarnir gefa út Let It Be.','https://www.thebeatles.com/let-it-be'),
    event('debut',1993,'Björk gefur út plötuna Debut.','https://bjork.bandcamp.com/album/debut'),
    event('post',1995,'Björk gefur út plötuna Post.','https://bjork.bandcamp.com/album/post'),
    event('homogenic',1997,'Björk gefur út plötuna Homogenic.','https://bjork.bandcamp.com/album/homogenic'),
  ], [
    event('explorer',1958,'Explorer 1, fyrsta bandaríska gervitunglið, fer á loft.','https://science.nasa.gov/mission/hubble/overview/hubble-timeline/hubble-history-timeline-full-text/'),
    event('apollo',1969,'Apollo 11 lendir á tunglinu.','https://www.nasa.gov/mission/apollo-11/'),
    event('voyager',1977,'Voyager 1 er skotið á loft.','https://voyager.gsfc.nasa.gov/mission.html'),
    event('hubble',1990,'Hubble-geimsjónaukanum er skotið á loft.','https://science.nasa.gov/mission/hubble/overview/hubble-timeline/hubble-history-timeline-full-text/'),
    event('curiosity',2012,'Marsjeppinn Curiosity lendir á Mars.','https://science.nasa.gov/mission/msl-curiosity/'),
    event('webb',2021,'James Webb-geimsjónaukanum er skotið á loft.','https://science.nasa.gov/mission/webb/'),
  ], [
    event('mac',1984,'Apple kynnir fyrstu Macintosh-tölvuna.',apple),
    event('www',1989,'Tim Berners-Lee leggur fram fyrstu tillögu sína að veraldarvefnum.','https://home.cern/science/computing/birth-web'),
    event('ipod',2001,'Fyrsti iPod kemur út.',apple),
    event('iphone',2007,'Apple kynnir fyrsta iPhone.','https://www.apple.com/newsroom/2007/01/09Apple-Reinvents-the-Phone-with-iPhone/'),
    event('ipad',2010,'Apple kynnir fyrsta iPad.','https://www.apple.com/newsroom/2010/01/27Apple-Launches-iPad/'),
    event('airpods',2016,'Apple kynnir fyrstu AirPods.','https://www.apple.com/newsroom/2016/09/07Apple-Reinvents-the-Wireless-Headphone-with-AirPods/'),
  ],
];

