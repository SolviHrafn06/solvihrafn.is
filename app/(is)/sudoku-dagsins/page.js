import {gameMetadata} from '../../daily-catalog';
import { SiteHeader, SiteFooter } from '../../experience';
import Sudoku from '../../sudoku-dagsins/game';
import '../../sudoku-dagsins/sudoku.css';

export const metadata = gameMetadata('sudoku', 'is');
export default function Page(){
 return <><SiteHeader/><main id="main" className="sudoku-main wrap"><Sudoku/></main><SiteFooter/></>;
}
