import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/quiz';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('country-outlines','en');
export default function Page() { return <><SiteHeader/><FiftyGame id="country-outlines" Round={Round}/><GameFooter id="country-outlines" locale="en"/></>; }
