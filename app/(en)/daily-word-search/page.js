import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/quick';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('wordsearch','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="wordsearch" Round={Round}/><GameFooter id="wordsearch" locale="en"/></>; }
