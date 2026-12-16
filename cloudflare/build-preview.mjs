// Builds out/ for the Cloudflare Worker. Default: the noindex preview without AdSense.
// `--production` keeps indexing and AdSense on for the real domain.
import {spawnSync} from 'node:child_process';
import {writeFileSync} from 'node:fs';

const production = process.argv.includes('--production');
const env = {...process.env, NETLIFY:'false', NEXT_PUBLIC_CLOUDFLARE_PREVIEW:'1'}; // the flag turns on the Worker-backed game settings
if (!production) env.ADSENSE_PUBLISHER_ID = '';
for (const args of [['node_modules/next/dist/bin/next','build'], ['scripts/flatten-rsc.mjs']]) {
  const result = spawnSync(process.execPath, args, {stdio:'inherit', env});
  if (result.status !== 0) process.exit(result.status ?? 1);
}
const cache = '/_next/static/*\n  Cache-Control: public, max-age=31536000, immutable\n';
writeFileSync('out/_headers', production ? cache : cache + '/*\n  X-Robots-Tag: noindex, nofollow\n');
console.log(production ? 'Production build ready in out/.' : 'Preview build (noindex, no AdSense) ready in out/.');
