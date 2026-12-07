import { SiteHeader, SiteFooter } from '../../experience';
import GameAnswers from '../../leikjasvor/game-answers';
import '../../leikjasvor/games.css';

export const metadata = {
  title: 'Leikjasvör',
  description: 'Svör við daglegum orðaleikjum og þrautum á íslensku og ensku. Veldu leik, skoðaðu eldri dagsetningar og sæktu tölvuútgáfuna.',
  alternates: { canonical: '/leikjasvor/' },
};

export default function GameAnswersPage() {
  return <><SiteHeader /><main id="main" className="wrap answers-main">
    <div className="answers-intro">
      <div><h1>Leikjasvör</h1><p>Íslenskir og enskir leikir.</p></div>
      <a className="answers-download" href="/leikjasvor/downloads/daily-game-menu.zip" download>Sækja tölvuútgáfuna <span aria-hidden="true">↗</span></a>
    </div>
    <GameAnswers />
  </main><SiteFooter /></>;
}
