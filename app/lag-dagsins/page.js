import { SiteHeader, SiteFooter } from '../experience';
import SongGame from './game';
import './song.css';

export const metadata = {
  title: 'Lag dagsins',
  description: 'Giskaðu á lag dagsins út frá útgáfuári, lengd og tegund.',
  alternates: { canonical: '/lag-dagsins/' },
};

export default function SongOfTheDayPage() {
  return <><SiteHeader /><main id="main" className="wrap song-main">
    <div className="song-intro"><h1>Lag dagsins</h1><p>Nýtt lag á hverjum degi. Skrifaðu heiti lagsins.</p></div>
    <SongGame />
  </main><SiteFooter /></>;
}
