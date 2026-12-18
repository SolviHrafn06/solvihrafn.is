import {gameMetadata} from '../../daily-catalog';
import { SiteHeader } from '../../experience';
import {GameFooter} from '../../site-footer';
import SongGame from '../../lag-dagsins/game';
import '../../lag-dagsins/song.css';

export const metadata = gameMetadata('lag', 'is');

export default function SongOfTheDayPage() {
  return <><SiteHeader /><main id="main" className="wrap song-main">
    <div className="song-intro"><h1 tabIndex={-1}>Lag dagsins</h1><p>Giskaðu á lagið.</p></div>
    <SongGame />
  </main><GameFooter id="lag" locale="is"/></>;
}
