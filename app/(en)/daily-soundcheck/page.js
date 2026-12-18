import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/trivia-round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('soundcheck','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="soundcheck" Round={Round}/><GameFooter id="soundcheck" locale="en"/></>; }
