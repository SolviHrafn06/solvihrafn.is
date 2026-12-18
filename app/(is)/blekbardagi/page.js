import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-replacements/battle';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('ink-battle','is');
export default function Page() { return <><SiteHeader/><FiftyGame id='ink-battle' Round={Round}/><p className="wrap fifty-credit">Hugmyndin er sótt í <a href="https://neal.fun/battle-draw/">Battle Draw by Neal Agarwal</a></p><GameFooter id="ink-battle" locale="is"/></>; }
