import {gameMetadata} from '../../daily-catalog';
import { SiteHeader, SiteFooter } from '../../experience';
import NumbersGame from '../../nadu-tolunni/game';
import '../../nadu-tolunni/numbers.css';

export const metadata = gameMetadata('tolur', 'en');

export default function Page() {
  return <><SiteHeader /><main id="main" className="numbers-main wrap"><NumbersGame /></main><SiteFooter /></>;
}
