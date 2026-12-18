import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/logic';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('slitherlink','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="slitherlink" Round={Round}/><GameFooter id="slitherlink" locale="is"/></>; }
