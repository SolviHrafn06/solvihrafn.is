import { SiteHeader, SiteFooter } from '../experience';
import Sudoku from './game';
import './sudoku.css';

export const metadata={
 title:'Sudoku dagsins',
 description:'Ný Sudoku-þraut á hverjum degi. Fylltu inn tölurnar frá 1 til 9.',
 alternates:{canonical:'/sudoku-dagsins/'}
};
export default function Page(){
 return <><SiteHeader/><main id="main" className="sudoku-main wrap"><Sudoku/></main><SiteFooter/></>;
}
