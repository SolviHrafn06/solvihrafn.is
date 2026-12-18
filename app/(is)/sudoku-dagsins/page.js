import {gameMetadata} from '../../daily-catalog';
import { SiteHeader } from '../../experience';
import {GameFooter} from '../../site-footer';
import Sudoku from '../../sudoku-dagsins/game';
import '../../sudoku-dagsins/sudoku.css';

export const metadata = gameMetadata('sudoku', 'is');
export default function Page(){
 return <><SiteHeader/><main id="main" className="sudoku-main wrap"><Sudoku/></main><GameFooter id="sudoku" locale="is"/></>;
}
