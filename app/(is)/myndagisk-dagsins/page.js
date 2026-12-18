import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/word';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('rebus','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="rebus" Round={Round}/><GameFooter id="rebus" locale="is"/></>; }
