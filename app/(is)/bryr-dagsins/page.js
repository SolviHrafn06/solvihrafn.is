import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import {BridgesGame} from '../../daily-logic/spatial-routes';
import '../../daily-logic/logic.css';
import '../../daily-logic/spatial-pack.css';
export const metadata = gameMetadata('bridges', 'is');
export default function Page() { return <><SiteHeader/><BridgesGame/><SiteFooter/></>; }
