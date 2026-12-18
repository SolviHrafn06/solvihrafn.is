import {gameMetadata} from '../../daily-catalog';
import { SiteHeader } from '../../experience';
import {GameFooter} from '../../site-footer';
import OrdDagsins from '../../ord-dagsins/game';
import '../../ord-dagsins/ord.css';
export const metadata = gameMetadata('ord', 'is');
export default function Page(){return <><SiteHeader/><main id="main" className="ord-main wrap"><OrdDagsins/></main><GameFooter id="ord" locale="is"/></>;}
