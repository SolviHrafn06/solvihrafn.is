import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/trivia-round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('iceland-uncovered','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="iceland-uncovered" Round={Round}/><GameFooter id="iceland-uncovered" locale="en"/></>; }
