import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/quiz';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('movie-emoji','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="movie-emoji" Round={Round}/><SiteFooter/></>; }
