import {gameMetadata} from '../../daily-catalog';
import { SiteHeader, SiteFooter } from '../../experience';
import Sudoku from '../../sudoku-dagsins/game';
import '../../sudoku-dagsins/sudoku.css';

export const metadata = gameMetadata('sudoku', 'en');
export default function Page(){
 return <><SiteHeader/><main id="main" className="sudoku-main wrap"><Sudoku/><section className="daily-game-guide"><h2>How to play</h2><p>Pick an empty square and enter a number. Turn on Notes to pencil in possible answers. You can undo a move without restarting.</p></section></main><SiteFooter/></>;
}
