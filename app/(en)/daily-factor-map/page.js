import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('factor-map','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="factor-map" Round={Round}/><GameFooter id="factor-map" locale="en"/></>; }
