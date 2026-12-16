'use client';

// Reopens the consent message from AdSense's Privacy & messaging tools (Google's documented googlefc API).
export default function AdConsentButton({label}) {
  function reopen() {
    window.googlefc = window.googlefc || {};
    window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
    window.googlefc.callbackQueue.push({CONSENT_API_READY: () => window.googlefc.showRevocationMessage()});
  }
  return <button type="button" className="site-info-consent" onClick={reopen}>{label}</button>;
}
