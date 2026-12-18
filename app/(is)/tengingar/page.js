import {gameMetadata} from '../../daily-catalog';
import { SiteHeader } from '../../experience';
import {GameFooter} from '../../site-footer';
import ConnectionsGame from '../../tengingar/game';
import '../../tengingar/tengingar.css';

export const metadata = gameMetadata('tengingar', 'is');

export default function Page() {
  return <><SiteHeader /><main id="main" className="connections-main wrap"><ConnectionsGame /></main><GameFooter id="tengingar" locale="is"/></>;
}
