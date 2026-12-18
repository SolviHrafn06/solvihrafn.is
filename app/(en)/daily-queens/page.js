import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import {QueensGame} from '../../daily-logic/spatial-routes';
import '../../daily-logic/logic.css';
import '../../daily-logic/spatial-pack.css';
export const metadata = gameMetadata('queens', 'en');
export default function Page() { return <><SiteHeader/><QueensGame/><GameFooter id="queens" locale="en"/></>; }
