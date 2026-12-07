import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/trivia-round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('food-atlas','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="food-atlas" Round={Round}/><SiteFooter/></>; }
