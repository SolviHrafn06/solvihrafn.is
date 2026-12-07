import {gameMetadata} from '../../daily-catalog';
import { SiteHeader, SiteFooter } from '../../experience';
import DailyChess from '../../skak-dagsins/game';
import '../../skak-dagsins/board.css';

export const metadata = gameMetadata('skak', 'is');

export default function Page() {
  return <><SiteHeader /><main id="main" className="wrap skak-main"><DailyChess /></main><SiteFooter /></>;
}

