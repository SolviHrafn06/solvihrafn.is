import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import LogicGame from '../../daily-logic/game';
import '../../daily-logic/logic.css';
import '../../daily-logic/extra-games.css';
export const metadata = gameMetadata('pegs', 'is');
export default function Page() { return <><SiteHeader/><LogicGame id="pegs"/><GameFooter id="pegs" locale="is"/></>; }
