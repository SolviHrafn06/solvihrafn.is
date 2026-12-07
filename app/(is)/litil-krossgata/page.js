import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/word';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('mini-crossword','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="mini-crossword" Round={Round}/><SiteFooter/></>; }
