import {SiteFooter} from './experience';
import GameNote from './static-game-note';

export function GameFooter({id, locale}) {
  return <>
    <GameNote id={id} locale={locale}/>
    <SiteFooter/>
  </>;
}
