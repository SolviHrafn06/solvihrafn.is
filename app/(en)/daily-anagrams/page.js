import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import {ScramblesGame} from '../../daily-logic/word-routes';
import '../../daily-logic/logic.css';
import '../../daily-logic/word-pack.css';
export const metadata = gameMetadata('scrambles', 'en');
export default function Page() { return <><SiteHeader/><ScramblesGame/><SiteFooter/></>; }
