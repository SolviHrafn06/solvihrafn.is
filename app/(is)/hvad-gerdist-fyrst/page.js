import {gameMetadata} from '../../daily-catalog';
import { SiteHeader, SiteFooter } from '../../experience';
import TimelineGame from '../../hvad-gerdist-fyrst/game';
import '../../hvad-gerdist-fyrst/timeline.css';

export const metadata = gameMetadata('fyrst', 'is');

export default function Page() {
  return <><SiteHeader /><main id="main" className="timeline-main wrap"><TimelineGame /></main><SiteFooter /></>;
}
