import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import Game from '../../domino-dagsins/game';
import '../../domino-dagsins/domino.css';
export const metadata = gameMetadata('domino', 'en');
export default function Page(){return <><SiteHeader/><Game/><GameFooter id="domino" locale="en"/></>}
