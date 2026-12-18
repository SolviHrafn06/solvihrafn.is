import {gameMetadata} from '../../daily-catalog';
import { SiteHeader } from '../../experience';
import {GameFooter} from '../../site-footer';
import WikiRace from '../../wiki-hlaup/game';
import '../../wiki-hlaup/wiki.css';

export const metadata = gameMetadata('wiki', 'en');
export default function Page() {
  return <><SiteHeader /><main id="main" className="wrap wiki-main"><WikiRace /><details className="daily-game-guide"><summary>How to play</summary><p>Start at the first article and follow links until you reach the target. Fewer clicks beat a faster time. Use About the articles when you don’t recognize either title.</p></details></main><GameFooter id="wiki" locale="en"/></>;
}
