import { SiteHeader, SiteFooter } from '../experience';
import WikiRace from './game';
import './wiki.css';

export const metadata = {
  title: 'Wiki-hlaup',
  description: 'Komdu þér á milli tveggja Wikipedia-greina með sem fæstum smellum.',
  alternates: { canonical: '/wiki-hlaup/' },
};
export default function Page() {
  return <><SiteHeader /><main id="main" className="wrap wiki-main"><WikiRace /></main><SiteFooter /></>;
}
