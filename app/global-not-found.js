import './globals.css';
import './recovery.css';

export const metadata = {title:'Page not found | Solvihrafn.is',robots:{index:false,follow:true}};
export default function GlobalNotFound() {
  return <html lang="en"><body><main className="missing-page wrap">
    <p className="missing-brand">solvihrafn<span className="brand-dot">.</span>is · 404</p>
    <h1>Page not found</h1>
    <p>This link might be old, but the daily games are still here.</p>
    <div className="missing-links">
      <a href="/">All games</a>
      <a href="/is/" lang="is" hrefLang="is">Allir leikir</a>
    </div>
  </main></body></html>;
}
