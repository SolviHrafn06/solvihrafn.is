// Publisher ID for the AdSense meta tag and loader. Build with ADSENSE_PUBLISHER_ID="" to leave AdSense out (the Cloudflare preview does).
export const publisherId = process.env.ADSENSE_PUBLISHER_ID ?? 'ca-pub-3389528889270365';

export function adsenseClient(value) {
  if (typeof value !== 'string') return null;
  const match = /^(?:ca-)?(pub-[0-9]{16})$/.exec(value.trim());
  return match ? 'ca-' + match[1] : null;
}

// Ownership verification meta field.
export function adsenseVerification(value) {
  const client = adsenseClient(value);
  return client ? { 'google-adsense-account': client } : {};
}

// Loader for ads placed from the AdSense dashboard, shared by both language layouts.
export function adsenseScriptSrc(value) {
  const client = adsenseClient(value);
  return client ? 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + client : null;
}
