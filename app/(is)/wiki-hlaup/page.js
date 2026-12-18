import {gameMetadata} from '../../daily-catalog';
import { SiteHeader } from '../../experience';
import {GameFooter} from '../../site-footer';
import WikiRace from '../../wiki-hlaup/game';
import '../../wiki-hlaup/wiki.css';

export const metadata = gameMetadata('wiki', 'is');
export default function Page() {
  return <><SiteHeader /><main id="main" className="wrap wiki-main"><WikiRace /></main><GameFooter id="wiki" locale="is"/></>;
}
