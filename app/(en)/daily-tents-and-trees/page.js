import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/logic';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('tents','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="tents" Round={Round}/><GameFooter id="tents" locale="en"/></>; }
