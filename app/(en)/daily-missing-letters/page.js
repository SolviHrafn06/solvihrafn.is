import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import {MissingGame} from '../../daily-logic/word-routes';
import '../../daily-logic/logic.css';
import '../../daily-logic/word-pack.css';
export const metadata = gameMetadata('missing', 'en');
export default function Page() { return <><SiteHeader/><MissingGame/><SiteFooter/></>; }
