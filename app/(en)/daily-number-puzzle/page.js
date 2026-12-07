import {gameMetadata} from '../../daily-catalog';
import { SiteHeader, SiteFooter } from '../../experience';
import NumbersGame from '../../nadu-tolunni/game';
import '../../nadu-tolunni/numbers.css';

export const metadata = gameMetadata('tolur', 'en');

export default function Page() {
  return <><SiteHeader /><main id="main" className="numbers-main wrap"><NumbersGame /><section className="daily-game-guide"><h2>How to play</h2><p>Pick a number, an operation, and another number. The result goes back into your tray. You don’t have to use every number to reach the target.</p></section></main><SiteFooter /></>;
}
