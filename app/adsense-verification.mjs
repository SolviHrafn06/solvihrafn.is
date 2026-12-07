// Ownership verification only. No AdSense script or network request.
export function adsenseVerification(value) {
  if (typeof value !== 'string') return {};
  const id = value.trim();
  const match = /^(?:ca-)?(pub-[0-9]{16})$/.exec(id);
  return match ? { 'google-adsense-account': 'ca-' + match[1] } : {};
};
