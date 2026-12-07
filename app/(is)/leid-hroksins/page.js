import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('rook-route','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="rook-route" Round={Round}/><SiteFooter/></>; }
