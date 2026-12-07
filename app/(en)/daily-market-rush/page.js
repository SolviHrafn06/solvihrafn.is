import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/market';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('market-rush','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="market-rush" Round={Round}/><SiteFooter/></>; }
