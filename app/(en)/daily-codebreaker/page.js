import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import LogicGame from '../../daily-logic/game';
import '../../daily-logic/logic.css';
export const metadata = gameMetadata('code', 'en');
export default function Page() { return <><SiteHeader/><LogicGame id="code"/><GameFooter id="code" locale="en"/></>; }
