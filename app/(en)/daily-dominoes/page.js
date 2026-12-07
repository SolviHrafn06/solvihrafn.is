import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import Game from '../../domino-dagsins/game';
import '../../domino-dagsins/domino.css';
export const metadata = gameMetadata('domino', 'en');
export default function Page(){return <><SiteHeader/><Game/><SiteFooter/></>}
