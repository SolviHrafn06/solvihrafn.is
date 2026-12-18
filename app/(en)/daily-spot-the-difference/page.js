import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/visual';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('spot-difference','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="spot-difference" Round={Round}/><GameFooter id="spot-difference" locale="en"/></>; }
