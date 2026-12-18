import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import Game from '../../domino-dagsins/game';
import '../../domino-dagsins/domino.css';
export const metadata = gameMetadata('domino', 'is');
export default function Page(){return <><SiteHeader/><Game/><GameFooter id="domino" locale="is"/></>}
