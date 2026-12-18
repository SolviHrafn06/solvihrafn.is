import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/arcade';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('corner-tactics','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="corner-tactics" Round={Round}/><GameFooter id="corner-tactics" locale="is"/></>; }
