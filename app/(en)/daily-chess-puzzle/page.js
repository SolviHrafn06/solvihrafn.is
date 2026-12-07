import {gameMetadata} from '../../daily-catalog';
import { SiteHeader, SiteFooter } from '../../experience';
import DailyChess from '../../skak-dagsins/game';
import '../../skak-dagsins/board.css';

export const metadata = gameMetadata('skak', 'en');

export default function Page() {
  return <><SiteHeader /><main id="main" className="wrap skak-main"><DailyChess /><details className="daily-game-guide"><summary>How to play</summary><p>Find the best move for the side to play and follow the puzzle through. Use the practice board to try different lines without spending your attempt.</p></details></main><SiteFooter /></>;
}

