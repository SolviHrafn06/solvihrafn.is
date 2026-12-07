import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('shared-letter','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="shared-letter" Round={Round}/><SiteFooter/></>; }
