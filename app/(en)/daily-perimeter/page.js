import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('perimeter','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="perimeter" Round={Round}/><GameFooter id="perimeter" locale="en"/></>; }
