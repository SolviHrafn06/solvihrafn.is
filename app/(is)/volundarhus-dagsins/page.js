import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import LogicGame from '../../daily-logic/game';
import '../../daily-logic/logic.css';
import '../../daily-logic/extra-games.css';
export const metadata = gameMetadata('maze', 'is');
export default function Page() { return <><SiteHeader/><LogicGame id="maze"/><GameFooter id="maze" locale="is"/></>; }
