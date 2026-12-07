import {gameMetadata} from '../../daily-catalog';
import {SiteHeader,SiteFooter} from '../../experience';
import FiftyGame from '../../daily-fifty/frame';
import Round from '../../daily-replacements/password';
import '../../daily-fifty/shared.css';

export const metadata = gameMetadata('password-puzzle','en');
export default function Page() { return <><SiteHeader/><FiftyGame id='password-puzzle' Round={Round}/><p className="wrap fifty-credit">Inspired by <a href="https://neal.fun/password-game/">The Password Game by Neal Agarwal</a></p><SiteFooter/></>; }
