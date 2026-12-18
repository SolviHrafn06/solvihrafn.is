import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/trivia-round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('food-atlas','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="food-atlas" Round={Round}/><GameFooter id="food-atlas" locale="is"/></>; }
