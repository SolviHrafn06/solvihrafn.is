import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import {LadderGame} from '../../daily-logic/word-routes';
import '../../daily-logic/logic.css';
import '../../daily-logic/word-pack.css';
export const metadata = gameMetadata('ladder', 'en');
export default function Page() { return <><SiteHeader/><LadderGame/><GameFooter id="ladder" locale="en"/></>; }
