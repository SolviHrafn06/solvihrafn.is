import {gameMetadata} from '../../daily-catalog';
import { SiteHeader, SiteFooter } from '../../experience';
import Golf from '../../putt-dagsins/game';
import '../../putt-dagsins/golf.css';

export const metadata = gameMetadata('putt', 'en');

export default function Page() {
  return <><SiteHeader /><main id="main" className="wrap golf-main"><Golf /><section className="daily-game-guide"><h2>How to play</h2><p>Pull back from the ball to aim and set the power, then release. You can also open the shot controls and set the angle and power with your keyboard.</p></section></main><SiteFooter /></>;
}

