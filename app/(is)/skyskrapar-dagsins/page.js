import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/number';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('skyscrapers','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="skyscrapers" Round={Round}/><GameFooter id="skyscrapers" locale="is"/></>; }
