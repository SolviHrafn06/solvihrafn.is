import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import {MinesGame} from '../../daily-logic/spatial-routes';
import '../../daily-logic/logic.css';
import '../../daily-logic/spatial-pack.css';
export const metadata = gameMetadata('mines', 'is');
export default function Page() { return <><SiteHeader/><MinesGame/><GameFooter id="mines" locale="is"/></>; }
