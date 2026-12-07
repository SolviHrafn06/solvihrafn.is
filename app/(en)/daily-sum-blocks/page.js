import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/number';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('sum-blocks','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="sum-blocks" Round={Round}/><SiteFooter/></>; }
