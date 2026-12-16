import '../globals.css';
import '../site-shell.css';
import '../daily-ui.css';
import { SiteExperience } from '../experience';
import { adsenseScriptSrc, publisherId } from '../adsense-verification.mjs';

const adsSrc = adsenseScriptSrc(publisherId);

export const metadata = {
  metadataBase: new URL('https://solvihrafn.is'),
  title: { default: 'Solvihrafn.is', template: '%s | Solvihrafn.is' },
  icons: { icon: '/favicon.svg' },
};

export default function RootLayout({ children }) {
  return <html lang="is"><head>{adsSrc && <script async src={adsSrc} crossOrigin="anonymous" />}</head><body><SiteExperience locale="is">{children}</SiteExperience></body></html>;
}
