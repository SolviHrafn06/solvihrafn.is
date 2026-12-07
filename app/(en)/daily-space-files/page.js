import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/trivia-round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('space-files','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="space-files" Round={Round}/><SiteFooter/></>; }
