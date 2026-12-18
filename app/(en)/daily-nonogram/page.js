import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import LogicGame from '../../daily-logic/game';
import '../../daily-logic/logic.css';
export const metadata = gameMetadata('picture', 'en');
export default function Page() { return <><SiteHeader/><LogicGame id="picture"/><GameFooter id="picture" locale="en"/></>; }
