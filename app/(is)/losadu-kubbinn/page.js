import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/unblock';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('unblock','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="unblock" Round={Round}/><SiteFooter/></>; }
