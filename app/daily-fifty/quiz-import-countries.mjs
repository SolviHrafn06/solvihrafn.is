// Run from the project root with node app/daily-fifty/quiz-import-countries.mjs
// Natural Earth v5.1.2, 1:50m Admin 0 Countries, public domain.
import { writeFile } from 'node:fs/promises';
const release = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/v5.1.2/geojson/ne_50m_admin_0_countries.geojson';
const codes = 'IS NO SE FI DK GB IE FR ES PT DE NL BE IT CH AT PL CZ SK HU RO BG GR SI HR BA RS AL MK ME UA LT LV EE TR GE AM AZ JO IL EG MA TN DZ LY SD ET KE UG TZ GH NG SN ML MR BF CM CG CD AO ZM ZW BW NA ZA MG MZ MW RW AU NZ ID MY VN TH KH LA MM PH JP KR KP CN MN IN PK BD LK NP BT AF IR IQ SA OM YE AE QA KZ UZ KG TJ TM CA US MX GT HN SV NI CR PA CU JM HT DO CO VE EC PE BO BR PY UY AR CL GY SR FJ'.split(' ');
const r = await fetch(release, { signal: AbortSignal.timeout(30000) });
if (!r.ok) throw new Error('Natural Earth download: ' + r.status);
const earth = await r.json();
const wrapped = (lon, around) => around + ((lon - around + 540) % 360) - 180;
function ringStats(raw, anchor = raw[0][0]) {
  const points = raw.map(([lon, lat]) => [wrapped(lon, anchor), lat]);
  let sum = 0, x = 0, y = 0;
  for (let i = 1; i < points.length; i++) {
    const [a,b] = points[i-1], [c,d] = points[i], q = a*d - b*c;
    sum += q; x += (a+c)*q; y += (b+d)*q;
  }
  if (Math.abs(sum) < .000001) return { points, area: 0, lon: points[0][0], lat: points[0][1] };
  const lat = y/(3*sum);
  return { points, area: Math.abs(sum) * Math.cos(lat * Math.PI / 180), lon: x/(3*sum), lat };
}
function compactPath(feature) {
  const p = feature.geometry.type === 'Polygon' ? [feature.geometry.coordinates] : feature.geometry.coordinates;
  const rings = p.map(part => part[0]);
  const main = rings.map(ring => ringStats(ring)).sort((a,b) => b.area-a.area)[0];
  const h = Math.cos(main.lat * Math.PI / 180);
  const close = rings.map(ring => ringStats(ring, main.lon)).filter(ring => ring.area >= main.area * .006 &&
    Math.hypot((ring.lon-main.lon)*h, (ring.lat-main.lat)) < 42);
  const points = close.flatMap(ring=>ring.points);
  const left = Math.min(...points.map(p=>p[0])), right = Math.max(...points.map(p=>p[0]));
  const bottom = Math.min(...points.map(p=>p[1])), top = Math.max(...points.map(p=>p[1]));
  const zoom = Math.min(272/((right-left)*h || .000001), 166/(top-bottom || .000001));
  // The viewBox is 320 x 200. Drop sub-pixel bends before quantizing the display polygons.
  function simplify(points, lo, hi, keep) {
    const [x,y]=points[lo], [u,v]=points[hi];
    const dx=u-x, dy=v-y, span=dx*dx+dy*dy;
    let far=.48**2, at=-1;
    for(let i=lo+1;i<hi;i++){
      const [px,py]=points[i], p=span ? Math.max(0,Math.min(1,((px-x)*dx+(py-y)*dy)/span)) : 0;
      const d=(px-x-p*dx)**2+(py-y-p*dy)**2;
      if(d>far){ far=d; at=i; }
    }
    if(at>=0){ simplify(points,lo,at,keep); keep.push(at); simplify(points,at,hi,keep); }
  }
  return close.map(({points}) => {
    const xy=points.map(([lon,lat])=>[160+(lon-(left+right)/2)*h*zoom,100-(lat-(bottom+top)/2)*zoom]);
    const indices=[0];
    simplify(xy,0,xy.length-1,indices);
    const compact=indices.map(i=>xy[i].map(Math.round).join(' ')).filter((pair,i,all)=>i===0||all[i-1]!==pair);
    return compact.length<3?'':'M'+compact.join(' ')+'Z';
  }).join('');
}
const byIso = new Map();
for (const feature of earth.features) {
  const iso = feature.properties.ISO_A2_EH;
  if (!codes.includes(iso)) continue;
  if ((byIso.get(iso)?.population ?? -1) >= feature.properties.POP_EST) continue;
  byIso.set(iso, {population:feature.properties.POP_EST, path:compactPath(feature)});
}
for (const iso of codes) if (!byIso.has(iso)) throw new Error('Missing Natural Earth geometry: ' + iso);
const common = Intl.DisplayNames;
const en = new common('en', {type:'region'}), is = new common('is', {type:'region'});
const data = codes.map(code=>[code,is.of(code),en.of(code),byIso.get(code).path]);
await writeFile(new URL('./quiz-country-outlines.json',import.meta.url), '[\n'+data.map(x=>JSON.stringify(x)).join(',\n')+'\n]\n');
console.log('Vendored '+data.length+' Natural Earth silhouettes');



