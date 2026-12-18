import {gameMetadata} from '../../daily-catalog';
import { SiteHeader } from '../../experience';
import {GameFooter} from '../../site-footer';
import NumbersGame from '../../nadu-tolunni/game';
import '../../nadu-tolunni/numbers.css';

export const metadata = gameMetadata('tolur', 'is');

export default function Page() {
  return <><SiteHeader /><main id="main" className="numbers-main wrap"><NumbersGame /></main><GameFooter id="tolur" locale="is"/></>;
}
