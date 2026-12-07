import {gameMetadata} from '../../daily-catalog';
import { SiteHeader, SiteFooter } from '../../experience';
import Golf from '../../putt-dagsins/game';
import '../../putt-dagsins/golf.css';

export const metadata = gameMetadata('putt', 'is');

export default function Page() {
  return <><SiteHeader /><main id="main" className="wrap golf-main"><Golf /></main><SiteFooter /></>;
}

