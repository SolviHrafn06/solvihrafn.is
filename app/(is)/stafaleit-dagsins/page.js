import {gameMetadata} from '../../daily-catalog';
import {SiteHeader} from '../../experience';
import {GameFooter} from '../../site-footer';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-fifty/word';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('word-hunt','is');
export default function Page() { return <><SiteHeader/><FiftyGame id="word-hunt" Round={Round}/><GameFooter id="word-hunt" locale="is"/></>; }
