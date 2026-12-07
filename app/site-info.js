import { SiteHeader, SiteFooter } from './experience';
import { localeHome } from './daily-catalog';

const copy = {
  en: {
    about: ['About the games', 'Play ten daily games in English and Icelandic. The puzzles reset at midnight UTC, and you don’t need an account to play.', 'Try Sudoku, guess a song or race between two Wikipedia articles. Your progress stays in this browser.'],
    privacy: ['Privacy', 'You don’t need an account. This site stores game progress, scores and preferences in your browser. Clearing site data removes those saves.', 'Some features connect to other services such as Wikipedia for articles and Deezer for music. These services receive requests from your browser when you use the relevant game.', 'No ads or analytics are currently enabled.'],
    games: 'See all daily games',
  },
  is: {
    about: ['Um leikina', 'Hér eru tíu daglegir leikir á íslensku og ensku. Nýjar þrautir koma á miðnætti að íslenskum tíma og þú þarft ekki að skrá þig inn.', 'Prófaðu sudoku, giskaðu á lag eða finndu leið milli tveggja Wikipedia-greina. Staðan þín geymist í vafranum.'],
    privacy: ['Persónuvernd', 'Þú þarft ekki að skrá þig inn. Staða í leikjum, stig og stillingar geymast í vafranum. Ef þú hreinsar gögn vefsins hverfa þessar upplýsingar úr vafranum.', 'Sumir leikir sækja efni til annarra þjónustuaðila, til dæmis greinar frá Wikipedia eða hljóðbrot frá Deezer. Þeir fá beiðni frá vafranum þegar þú notar viðkomandi leik.', 'Engar auglýsingar eða vefmælingar eru virkar eins og er.'],
    games: 'Sjá alla leiki',
  },
};
const routes = {
  about: {en:'/about/',is:'/is/um/'},
  privacy: {en:'/privacy/',is:'/is/personuvernd/'},
};
export function infoMetadata(locale, page) {
  const [title, description] = copy[locale][page];
  return { title, description, alternates: {canonical:routes[page][locale], languages:{...routes[page],'x-default':routes[page].en}} };
}
export default function SiteInfo({locale,page}) {
  const [title,...paragraphs] = copy[locale][page];
  return <><SiteHeader/><main id="main" className="wrap"><article className="site-info">
    <h1>{title}</h1>{paragraphs.map(text=><p key={text}>{text}</p>)}
    <a href={localeHome(locale)}>{copy[locale].games}</a>
  </article></main><SiteFooter/></>;
}
