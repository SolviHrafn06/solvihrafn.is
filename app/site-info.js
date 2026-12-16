import { SiteHeader, SiteFooter } from './experience';
import { localeHome } from './daily-catalog';
import AdConsentButton from './ad-consent';

const copy = {
  en: {
    saves: ['Returning to a puzzle', 'Use the same browser and device to pick up a saved game. The day changes at midnight UTC. Switching languages takes you to the corresponding game. Some word games have separate puzzles and progress in each language, so switch back to find your earlier guesses.'],
    services: ['Browser storage and fonts', 'Your saved games do not sync between devices through this site. A private window may discard them when it closes. Pages also request fonts from Google Fonts, even if you never open a game.'],
    about: ['About the games', 'Play daily games in English and Icelandic. The puzzles reset at midnight UTC, and you don’t need an account to play.', 'Try Sudoku, guess a song or race between two Wikipedia articles. Your progress stays in this browser.'],
    privacy: ['Privacy', 'You don’t need an account. This site stores game progress, scores and preferences in your browser. Clearing site data removes those saves.', 'Some features connect to other services such as Wikipedia for articles and Deezer for music. These services receive requests from your browser when you use the relevant game.', 'No analytics are enabled.'],
    ads: ['Advertising', 'Pages show ads served by Google AdSense. Google and its partners may use cookies or similar technologies to show ads based on your visits to this and other websites. Visitors in the EEA, the UK and Switzerland are asked for consent before personalised ads are shown, and can change that choice at any time.', ['How Google uses information from sites that use its services', 'https://policies.google.com/technologies/partner-sites'], ['Manage personalised ads in My Ad Center', 'https://myadcenter.google.com/'], 'Change ad consent'],
    games: 'See all daily games',
  },
  is: {
    saves: ['Að halda áfram í leik', 'Opnaðu leikinn í sama vafra og á sama tæki til að halda áfram. Dagurinn skiptir á miðnætti að íslenskum tíma. Þegar þú skiptir um tungumál opnast sami leikur á hinu málinu. Sumir orðaleikir eru með ólíkar þrautir og vista stöðuna sérstaklega fyrir hvort mál. Skiptu aftur um mál til að finna fyrri tilraunir.'],
    services: ['Vistun og leturgerðir', 'Vefurinn samstillir ekki stöðu leikja milli tækja. Ef þú spilar í einkaglugga gæti staðan glatast þegar þú lokar honum. Vafrinn sækir líka letur frá Google Fonts þótt þú opnir engan leik.'],
    about: ['Um leikina', 'Hér eru daglegir leikir á íslensku og ensku. Nýjar þrautir koma á miðnætti að íslenskum tíma og þú þarft ekki að skrá þig inn.', 'Prófaðu sudoku, giskaðu á lag eða finndu leið milli tveggja Wikipedia-greina. Staðan þín geymist í vafranum.'],
    privacy: ['Persónuvernd', 'Þú þarft ekki að skrá þig inn. Staða í leikjum, stig og stillingar geymast í vafranum. Ef þú hreinsar gögn vefsins hverfa þessar upplýsingar úr vafranum.', 'Sumir leikir sækja efni til annarra þjónustuaðila, til dæmis greinar frá Wikipedia eða hljóðbrot frá Deezer. Þeir fá beiðni frá vafranum þegar þú notar viðkomandi leik.', 'Engar vefmælingar eru virkar.'],
    ads: ['Auglýsingar', 'Síðurnar birta auglýsingar frá Google AdSense. Google og samstarfsaðilar geta notað vafrakökur eða sambærilega tækni til að birta auglýsingar út frá heimsóknum þínum á þennan og aðra vefi. Gestir á EES-svæðinu, í Bretlandi og Sviss eru beðnir um samþykki áður en sérsniðnar auglýsingar birtast og geta breytt vali sínu hvenær sem er.', ['Hvernig Google notar upplýsingar frá vefjum sem nota þjónustu Google', 'https://policies.google.com/technologies/partner-sites?hl=is'], ['Stjórna sérsniðnum auglýsingum í My Ad Center', 'https://myadcenter.google.com/?hl=is'], 'Breyta samþykki fyrir auglýsingum'],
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
const changes = {
  en: [
    'Color Hop, Arrow Trail and Ice Slide now warn you when a legal move leaves no route to the flag. Undo still takes you back one move.',
    'Compound Words now has 50 prompts per language, enough for ten days without a repeat. Iceland Uncovered has 40 clues, enough for eight days.',
    'Water Lab shows exactly how much will pour before you choose a jug. Mini Golf shows the pull direction as you aim.',
    'Edit individual commands in Robot Program, see where pieces fit in Shape Fit, and preview the next wagon move in Train Yard.',
  ],
  is: [
    'Litahopp, Örvaslóð og Hálkan láta nú vita ef þú lendir í blindgötu. Þá geturðu bakkað með því að afturkalla leikinn.',
    'Samsett orð er nú með 50 þrautir á hvoru tungumáli. Það dugar í tíu daga án endurtekninga. Leikurinn Ísland á ný er með 40 vísbendingar sem duga í átta daga.',
    'Vatnsglösin sýna nú hvað hellist mikið áður en þú velur glas. Í Pútti dagsins sérðu betur í hvaða átt þú ert að miða.',
    'Í Vélmenninu er hægt að breyta stakri skipun. Í Formapúsli sjást laus pláss fyrir valinn kubb og í Lestarstöðinni sést hvaða braut getur tekið við vagninum.',
  ],
};
export default function SiteInfo({locale,page}) {
  const [title,...paragraphs] = copy[locale][page];
  const [heading,detail] = copy[locale][page==='about'?'saves':'services'];
  const [adsHeading,adsText,...adLinks] = copy[locale].ads, consentLabel = adLinks.pop();
  return <><SiteHeader/><main id="main" className="wrap"><article className="site-info">
    <h1>{title}</h1>{paragraphs.map(text=><p key={text}>{text}</p>)}
    <h2>{heading}</h2><p>{detail}</p>
    {page==='privacy'&&<section aria-labelledby="ads">
      <h2 id="ads">{adsHeading}</h2><p>{adsText}</p>
      <ul>{adLinks.map(([text,href])=><li key={href}><a href={href} rel="noopener">{text}</a></li>)}</ul>
      <AdConsentButton label={consentLabel}/>
    </section>}
    {page==='about'&&<section aria-labelledby="updates">
      <h2 id="updates">{locale==='is'?'Nýtt á vefnum':'What’s new'}</h2>
      <ul>{changes[locale].map(change=><li key={change}><p>{change}</p></li>)}</ul>
    </section>}
    <a href={localeHome(locale)}>{copy[locale].games}</a>
  </article></main><SiteFooter/></>;
}
