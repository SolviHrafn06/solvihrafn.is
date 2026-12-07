import {gameMetadata} from '../../daily-catalog';
import { SiteHeader, SiteFooter } from '../../experience';
import ConnectionsGame from '../../tengingar/game';
import '../../tengingar/tengingar.css';

export const metadata = gameMetadata('tengingar', 'en');

export default function Page() {
  return <><SiteHeader /><main id="main" className="connections-main wrap"><ConnectionsGame /></main><SiteFooter /></>;
}
