import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/number';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('magic-square','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="magic-square" Round={Round}/><SiteFooter/></>; }
