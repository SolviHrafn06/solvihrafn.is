import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/number';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('number-path','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="number-path" Round={Round}/><GameFooter id="number-path" locale="en"/></>; }
