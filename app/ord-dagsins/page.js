import { SiteHeader, SiteFooter } from '../experience';
import OrdDagsins from './game';
import './ord.css';
export const metadata={title:'Orð dagsins',description:'Finndu fimm stafa orðið í sex tilraunum.',alternates:{canonical:'/ord-dagsins/'}};
export default function Page(){return <><SiteHeader/><main id="main" className="ord-main wrap"><OrdDagsins/></main><SiteFooter/></>;}
