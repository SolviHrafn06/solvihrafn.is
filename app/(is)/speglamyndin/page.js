import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('mirror-grid','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="mirror-grid" Round={Round}/><GameFooter id="mirror-grid" locale="is"/></>; }
