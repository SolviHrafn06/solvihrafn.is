import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('color-hop','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="color-hop" Round={Round}/><SiteFooter/></>; }
