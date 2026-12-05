import {SiteHeader,SiteFooter} from '../experience';
import Game from './game';
import './domino.css';
export const metadata={title:'Dómínó dagsins',description:'Raðaðu dómínóunum svo allar reglurnar standist.'};
export default function Page(){return <><SiteHeader/><Game/><SiteFooter/></>}
