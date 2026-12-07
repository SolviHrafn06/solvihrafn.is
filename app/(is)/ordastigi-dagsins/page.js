import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import {LadderGame} from '../../daily-logic/word-routes';
import '../../daily-logic/logic.css';
import '../../daily-logic/word-pack.css';
export const metadata = gameMetadata('ladder', 'is');
export default function Page() { return <><SiteHeader/><LadderGame/><SiteFooter/></>; }
