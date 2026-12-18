import {gameMetadata} from '../../daily-catalog';
import { SiteHeader } from '../../experience';
import {GameFooter} from '../../site-footer';
import Golf from '../../putt-dagsins/game';
import '../../putt-dagsins/golf.css';

export const metadata = gameMetadata('putt', 'en');

export default function Page() {
  return <><SiteHeader /><main id="main" className="wrap golf-main"><Golf /><details className="daily-game-guide"><summary>How to play</summary><p>Pull back from the ball to aim and set the power, then release. You can also open the shot controls and set the angle and power with your keyboard.</p></details></main><GameFooter id="putt" locale="en"/></>;
}

