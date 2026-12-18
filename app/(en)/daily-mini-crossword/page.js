import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/word';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('mini-crossword','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="mini-crossword" Round={Round}/><GameFooter id="mini-crossword" locale="en"/></>; }
