import { SiteHeader, SiteFooter } from '../experience';
import ConnectionsGame from './game';
import './tengingar.css';

export const metadata = {
  title: 'Tengingar',
  description: 'Finndu fjóra flokka í sextán orðum. Ný þraut á hverjum degi.',
  alternates: { canonical: '/tengingar/' },
};

export default function Page() {
  return <><SiteHeader /><main id="main" className="connections-main wrap"><ConnectionsGame /></main><SiteFooter /></>;
}
