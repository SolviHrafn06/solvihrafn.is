import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/trivia-round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('fact-or-fox','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="fact-or-fox" Round={Round}/><GameFooter id="fact-or-fox" locale="is"/></>; }
