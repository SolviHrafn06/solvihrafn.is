import {SiteHeader, SiteFooter} from '../../experience';
import {gameMetadata} from '../../daily-catalog';
import DailyWord from '../../ord-dagsins/game';
import '../../ord-dagsins/ord.css';
export const metadata = gameMetadata('ord','en');
export default function Page(){return <><SiteHeader/><main id="main" className="wrap ord-main"><DailyWord/></main><SiteFooter/></>;}
