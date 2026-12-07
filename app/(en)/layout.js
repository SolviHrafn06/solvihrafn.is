import '../globals.css';
import '../enhancements.css';
import '../showcase.css';
import '../platformer.css';
import '../daily-ui.css';
import { SiteExperience } from '../experience';

export const metadata = {
  metadataBase: new URL('https://solvihrafn.is'),
  title: { default: 'Solvihrafn.is', template: '%s | Solvihrafn.is' },
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }) {
  return <html lang="en"><body><SiteExperience locale="en">{children}</SiteExperience></body></html>;
}
