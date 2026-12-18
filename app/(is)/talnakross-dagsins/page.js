import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import {TotalsGame} from '../../daily-logic/number-routes';
import '../../daily-logic/logic.css';
import '../../daily-logic/number-pack.css';
export const metadata = gameMetadata('totals', 'is');
export default function Page() { return <><SiteHeader/><TotalsGame/><GameFooter id="totals" locale="is"/></>; }
