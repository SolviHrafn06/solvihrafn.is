import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-hundred/round';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('checker-fix','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="checker-fix" Round={Round}/><GameFooter id="checker-fix" locale="is"/></>; }
