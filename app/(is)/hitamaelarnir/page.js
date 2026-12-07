import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/fresh-round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('thermometers','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="thermometers" Round={Round}/><SiteFooter/></>; }
