import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/market';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('market-rush','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="market-rush" Round={Round}/><GameFooter id="market-rush" locale="is"/></>; }
