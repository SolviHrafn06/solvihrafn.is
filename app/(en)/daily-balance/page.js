import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import {BalanceGame} from '../../daily-logic/number-routes';
import '../../daily-logic/logic.css';
import '../../daily-logic/number-pack.css';
export const metadata = gameMetadata('balance', 'en');
export default function Page() { return <><SiteHeader/><BalanceGame/><GameFooter id="balance" locale="en"/></>; }
