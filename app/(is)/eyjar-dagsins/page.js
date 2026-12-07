import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/logic';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('nurikabe','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="nurikabe" Round={Round}/><SiteFooter/></>; }
