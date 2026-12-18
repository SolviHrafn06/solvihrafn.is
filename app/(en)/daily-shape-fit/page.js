import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/fresh-round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('shape-fit','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="shape-fit" Round={Round}/><GameFooter id="shape-fit" locale="en"/></>; }
