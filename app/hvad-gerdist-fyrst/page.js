import { SiteHeader, SiteFooter } from '../experience';
import TimelineGame from './game';
import './timeline.css';

export const metadata = {
  title: 'Hvað gerðist fyrst?',
  description: 'Raðaðu fimm atburðum frá þeim elsta til þess nýjasta. Ný þraut á hverjum degi.',
  alternates: { canonical: '/hvad-gerdist-fyrst/' },
};

export default function Page() {
  return <><SiteHeader /><main id="main" className="timeline-main wrap"><TimelineGame /></main><SiteFooter /></>;
}
