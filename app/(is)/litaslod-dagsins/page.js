import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/flow';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('color-flow','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="color-flow" Round={Round}/><GameFooter id="color-flow" locale="is"/></>; }
