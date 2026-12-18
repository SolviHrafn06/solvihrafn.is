import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/trivia-round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('game-worlds','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="game-worlds" Round={Round}/><GameFooter id="game-worlds" locale="en"/></>; }
