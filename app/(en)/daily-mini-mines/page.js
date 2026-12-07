import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import {MinesGame} from '../../daily-logic/spatial-routes';
import '../../daily-logic/logic.css';
import '../../daily-logic/spatial-pack.css';
export const metadata = gameMetadata('mines', 'en');
export default function Page() { return <><SiteHeader/><MinesGame/><SiteFooter/></>; }
