import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import {ScramblesGame} from '../../daily-logic/word-routes';
import '../../daily-logic/logic.css';
import '../../daily-logic/word-pack.css';
export const metadata = gameMetadata('scrambles', 'is');
export default function Page() { return <><SiteHeader/><ScramblesGame/><GameFooter id="scrambles" locale="is"/></>; }
