import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/visual';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('jigsaw','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="jigsaw" Round={Round}/><SiteFooter/></>; }
