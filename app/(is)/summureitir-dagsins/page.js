import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/number';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('sum-blocks','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="sum-blocks" Round={Round}/><GameFooter id="sum-blocks" locale="is"/></>; }
