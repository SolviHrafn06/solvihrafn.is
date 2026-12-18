import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/visual';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('memory-sequence','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="memory-sequence" Round={Round}/><GameFooter id="memory-sequence" locale="en"/></>; }
