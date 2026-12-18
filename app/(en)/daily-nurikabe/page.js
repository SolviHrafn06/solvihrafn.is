import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/logic';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('nurikabe','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="nurikabe" Round={Round}/><GameFooter id="nurikabe" locale="en"/></>; }
