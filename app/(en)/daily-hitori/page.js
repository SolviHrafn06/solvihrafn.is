import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/logic';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('hitori','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="hitori" Round={Round}/><SiteFooter/></>; }
