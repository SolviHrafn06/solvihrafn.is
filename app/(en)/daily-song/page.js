import {gameMetadata} from '../../daily-catalog';
import { SiteHeader, SiteFooter } from '../../experience';
import SongGame from '../../lag-dagsins/game';
import '../../lag-dagsins/song.css';

export const metadata = gameMetadata('lag', 'en');

export default function SongOfTheDayPage() {
  return <><SiteHeader /><main id="main" className="wrap song-main">
    <div className="song-intro"><h1>Daily Song Guess</h1><p>Listen to the clip and guess the song.</p></div>
    <SongGame />
  <section className="daily-game-guide"><h2>How to play</h2><p>Listen to the opening clip, then search by song or artist. Guesses and hints use an attempt in the daily round. You can also play older songs or try endless mode.</p></section></main><SiteFooter /></>;
}
