import {gameMetadata} from '../../daily-catalog';
import { SiteHeader, SiteFooter } from '../../experience';
import WikiRace from '../../wiki-hlaup/game';
import '../../wiki-hlaup/wiki.css';

export const metadata = gameMetadata('wiki', 'is');
export default function Page() {
  return <><SiteHeader /><main id="main" className="wrap wiki-main"><WikiRace /></main><SiteFooter /></>;
}
