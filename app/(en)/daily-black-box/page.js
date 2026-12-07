import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/arcade';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('black-box','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="black-box" Round={Round}/><SiteFooter/></>; }
