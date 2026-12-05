import { SiteHeader, SiteFooter } from '../experience';
import Golf from './game';
import './golf.css';

export const metadata = {
  title: 'Pútt dagsins',
  description: 'Ný hola á hverjum degi. Í hvað mörgum höggum klárarðu hana?',
  alternates: { canonical: '/putt-dagsins/' },
};

export default function Page() {
  return <><SiteHeader /><main id="main" className="wrap golf-main"><Golf /></main><SiteFooter /></>;
}

