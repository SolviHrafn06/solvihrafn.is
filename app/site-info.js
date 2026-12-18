import { SiteHeader, SiteFooter } from './experience';
import { localeHome } from './daily-catalog';
import AdConsentButton from './ad-consent';

const contactEmail = 'solvihrafn200@gmail.com';
const copy = {
  en: {
    saves: ['Returning to a puzzle', 'Use the same browser and device to pick up a saved game. The day changes at midnight UTC. Switching languages takes you to the corresponding game. Some word games have separate puzzles and progress in each language, so switch back to find your earlier guesses.'],
    services: ['Browser storage and fonts', 'Your saved games do not sync between devices through this site. A private window may discard them when it closes. Pages also request fonts from Google Fonts, even if you never open a game.'],
    about: ['About the games', 'I’m Sölvi Hrafn. I built Solvihrafn.is to bring 100 free daily games together in Icelandic and English. You can play without an account.',
      'Some puzzles are easy to share across languages. A Sudoku grid works just as well in Reykjavík as it does in London. A word ladder is different. Every step has to be a real word, so the two languages have their own sets of words and routes.'],
    making: ['How the puzzles are made',
      'In Daily Number Puzzle, the game starts with six tiles and works forward. It combines them using legal moves, keeping only positive whole numbers. The result becomes the target. That gives every puzzle a solution, and you might find a shorter one.',
      'What Came First? draws one event each from Icelandic history, games, music, space and technology. The five years have to be different. After you play, follow the source beside each event to check its date.',
      'Daily Chess Puzzle uses positions from Lichess. Daily Song Guess uses clips from Deezer. The date determines which puzzle you get, so friends can compare their results on the same day.'],
    contact: ['Contact', 'Email me with questions, suggestions or corrections about the games. If you’re reporting a problem, include the game name, puzzle date and language.'],
    feedback: ['Found a mistake?', 'Include the game name, puzzle date, language and what happened. For a display problem, tell me which device and browser you used. You’ll need a GitHub account to post a report. Reports are public, so leave out personal details.', 'Report a problem on GitHub'],
    privacy: ['Privacy', 'You don’t need an account. This site stores game progress, scores and preferences in your browser. Clearing site data removes those saves.', 'Some features connect to other services such as Wikipedia for articles and Deezer for music. These services receive requests from your browser when you use the relevant game.', 'No analytics are enabled.'],
    ads: ['Advertising', 'Pages show ads served by Google AdSense. Google and its partners may use cookies or similar technologies to show ads based on your visits to this and other websites. Visitors in the EEA, the UK and Switzerland are asked for consent before personalised ads are shown, and can change that choice at any time.', ['How Google uses information from sites that use its services', 'https://policies.google.com/technologies/partner-sites'], ['Manage personalised ads in My Ad Center', 'https://myadcenter.google.com/'], 'Change ad consent'],
    games: 'See all daily games',
  },
  is: {
    saves: ['Að halda áfram í leik', 'Opnaðu leikinn í sama vafra og á sama tæki til að halda áfram. Dagurinn skiptir á miðnætti að íslenskum tíma. Þegar þú skiptir um tungumál opnast sami leikur á hinu málinu. Sumir orðaleikir eru með ólíkar þrautir og vista stöðuna sérstaklega fyrir hvort mál. Skiptu aftur um mál til að finna fyrri tilraunir.'],
    services: ['Vistun og leturgerðir', 'Vefurinn samstillir ekki stöðu leikja milli tækja. Ef þú spilar í einkaglugga gæti staðan glatast þegar þú lokar honum. Vafrinn sækir líka letur frá Google Fonts þótt þú opnir engan leik.'],
    about: ['Um leikina', 'Ég heiti Sölvi Hrafn og bjó til Solvihrafn.is. Hér hef ég safnað saman 100 daglegum leikjum á íslensku og ensku. Þú getur spilað ókeypis án þess að skrá þig inn.',
      'Sumar þrautir er auðvelt að deila milli tungumála. Sama sudokuþrautin gengur jafnt upp í Reykjavík og London. Í Orðastiganum þarf hins vegar hvert skref að mynda gilt orð. Þess vegna hefur hvort tungumál sinn orðalista og sínar leiðir.'],
    making: ['Hvernig verða þrautirnar til?',
      'Í Náðu tölunni byrjar leikurinn með sex tölur og reiknar sig áfram eftir reglum leiksins. Úr hverju skrefi þarf að koma heil tala stærri en núll. Lokaútkoman verður tala dagsins. Þannig er alltaf til lausn en kannski finnur þú styttri leið.',
      'Í Hvað gerðist fyrst? er valinn einn atburður úr hverjum flokki. Flokkarnir eru Íslandssaga, tölvuleikir, tónlist, geimferðir og tækni. Engir tveir atburðir mega hafa gerst sama ár. Að leik loknum geturðu skoðað heimildina við hvern atburð.',
      'Skák dagsins notar stöður frá Lichess og Lag dagsins sækir hljóðbrot frá Deezer. Dagsetningin ræður hvaða þraut þú færð svo þú getur borið árangurinn saman við vini þína.'],
    contact: ['Hafðu samband', 'Sendu mér tölvupóst ef þú hefur spurningar, uppástungur eða leiðréttingar um leikina. Ef þú vilt benda á villu skaltu nefna leikinn, dagsetningu þrautarinnar og tungumálið.'],
    feedback: ['Fannstu villu?', 'Segðu mér í hvaða leik þú varst, dagsetningu þrautarinnar, tungumálið og hvað gerðist. Ef eitthvað birtist rangt hjálpar að vita hvaða tæki og vafra þú notaðir. Þú þarft GitHub-aðgang til að senda ábendingu. Allir geta lesið ábendingarnar svo slepptu persónuupplýsingum.', 'Senda ábendingu á GitHub'],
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
    'Compound Words now has 50 prompts per language, enough for ten days without a repeat. Iceland Uncovered has an expanded set of places, with notes and map links after the quiz.',
    'Water Lab shows exactly how much will pour before you choose a jug. Mini Golf shows the pull direction as you aim.',
    'Edit individual commands in Robot Program, see where pieces fit in Shape Fit, and preview the next wagon move in Train Yard.',
  ],
  is: [
    'Litahopp, Örvaslóð og Hálkan láta nú vita ef þú lendir í blindgötu. Þá geturðu bakkað með því að afturkalla leikinn.',
    'Samsett orð er nú með 50 þrautir á hvoru tungumáli. Það dugar í tíu daga án endurtekninga. Fleiri staðir hafa bæst við í Ísland á ný og að leik loknum má lesa um þá og skoða þá á korti.',
    'Vatnsglösin sýna nú hvað hellist mikið áður en þú velur glas. Í Pútti dagsins sérðu betur í hvaða átt þú ert að miða.',
    'Í Vélmenninu er hægt að breyta stakri skipun. Í Formapúsli sjást laus pláss fyrir valinn kubb og í Lestarstöðinni sést hvaða braut getur tekið við vagninum.',
  ],
};
export default function SiteInfo({locale,page}) {
  const [title,...paragraphs] = copy[locale][page];
  const [heading,detail] = copy[locale][page==='about'?'saves':'services'];
  const [adsHeading,adsText,...adLinks] = copy[locale].ads, consentLabel = adLinks.pop();
  return <><SiteHeader/><main id="main" className="wrap"><article className={page==='about'?'site-info site-info-about':'site-info'}>
    <h1>{title}</h1>{paragraphs.map(text=><p key={text}>{text}</p>)}
    {page==='about' && <>
      <h2>{copy[locale].making[0]}</h2>
      {copy[locale].making.slice(1).map(text => <p key={text}>{text}</p>)}
      <section aria-labelledby="contact">
        <h2 id="contact">{copy[locale].contact[0]}</h2>
        <p>{copy[locale].contact[1]}</p>
        <p><a href={'mailto:' + contactEmail}>{contactEmail}</a></p>
      </section>
      <section aria-labelledby="feedback">
        <h2 id="feedback">{copy[locale].feedback[0]}</h2>
        <p>{copy[locale].feedback[1]}</p>
        <p><a href="https://github.com/SolviHrafn06/solvihrafn.is/issues/new">{copy[locale].feedback[2]}</a></p>
      </section>
    </>}
    <h2>{heading}</h2><p>{detail}</p>
    {page==='privacy'&&<p>{locale==='is'
      ? 'Þegar þú lýkur leik dagsins er niðurstaðan talin með í heildartölum dagsins. Í niðurstöðugrunninum eru dagsetning, leikur, tungumál eða erfiðleikastig þar sem við á, hvort markmiðinu var náð og tilviljanakennt auðkenni til að forðast tvítalningu. Í sumum leikjum er fjöldi tilrauna, villna eða högga einnig skráður. Grunnurinn geymir engin nöfn, netföng eða IP-tölur. Eldri niðurstöður eru hreinsaðar reglulega. Heildartölur birtast frá fimm niðurstöðum. Þegar endalausri umferð í Lagi dagsins lýkur eru stigin, dagsetningin og tilviljanakennt auðkenni umferðarinnar vistuð fyrir listann yfir lengstu raðir. Aðeins 100 hæstu stigin eru geymd.'
      : 'When you finish a daily game, your result counts toward that day’s totals. The results database stores the date, game, language or difficulty where relevant, whether you reached the goal, and a random code to prevent double counting. Some games also record guesses, tries, mistakes or strokes. The database stores no names, email addresses or IP addresses. Older results are cleared regularly. Aggregates appear after five results. When an endless run of Daily Song Guess ends, its score, the date and a random run code are saved for the longest-streaks board. Only the top 100 scores are kept.'}</p>}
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
