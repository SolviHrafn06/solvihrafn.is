import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/trivia-round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('wild-talents','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="wild-talents" Round={Round}/><SiteFooter/></>; }
