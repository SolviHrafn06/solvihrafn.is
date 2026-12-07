import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('intersection','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="intersection" Round={Round}/><SiteFooter/></>; }
