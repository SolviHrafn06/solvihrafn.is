import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import {BridgesGame} from '../../daily-logic/spatial-routes';
import '../../daily-logic/logic.css';
import '../../daily-logic/spatial-pack.css';
export const metadata = gameMetadata('bridges', 'en');
export default function Page() { return <><SiteHeader/><BridgesGame/><GameFooter id="bridges" locale="en"/></>; }
