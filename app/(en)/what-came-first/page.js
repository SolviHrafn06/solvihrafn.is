import {gameMetadata} from '../../daily-catalog';
import { SiteHeader } from '../../experience';
import {GameFooter} from '../../site-footer';
import TimelineGame from '../../hvad-gerdist-fyrst/game';
import '../../hvad-gerdist-fyrst/timeline.css';

export const metadata = gameMetadata('fyrst', 'en');

export default function Page() {
  return <><SiteHeader /><main id="main" className="timeline-main wrap"><TimelineGame /></main><GameFooter id="fyrst" locale="en"/></>;
}
