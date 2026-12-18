import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-replacements/rare';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('rare-answers','is');
export default function Page() { return <><SiteHeader/><FiftyGame id='rare-answers' Round={Round}/><p className="wrap fifty-credit">Hugmyndin er sótt í <a href="https://krillion.io/">Krillion</a></p><GameFooter id="rare-answers" locale="is"/></>; }
