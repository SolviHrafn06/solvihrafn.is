import { SiteHeader, SiteFooter } from '../experience';
import DailyChess from './game';
import './board.css';

export const metadata = {
  title: 'Skák dagsins',
  description: 'Ný skákþraut á hverjum degi. Finnurðu besta leikinn?',
  alternates: { canonical: '/skak-dagsins/' },
};

export default function Page() {
  return <><SiteHeader /><main id="main" className="wrap skak-main"><DailyChess /></main><SiteFooter /></>;
}

