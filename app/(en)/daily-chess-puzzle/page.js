import {gameMetadata} from '../../daily-catalog';
import { SiteHeader, SiteFooter } from '../../experience';
import DailyChess from '../../skak-dagsins/game';
import '../../skak-dagsins/board.css';

export const metadata = gameMetadata('skak', 'en');

export default function Page() {
  return <><SiteHeader /><main id="main" className="wrap skak-main"><DailyChess /><section className="daily-game-guide"><h2>How to play</h2><p>Find the best move for the side to play and follow the puzzle through. Use the practice board to try different lines without spending your attempt.</p></section></main><SiteFooter /></>;
}

