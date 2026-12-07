import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('compound','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="compound" Round={Round}/><SiteFooter/></>; }
