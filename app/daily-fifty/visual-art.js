const palettes = [
  ['#f6c7ab','#fcefaa','#b582a4','#6e6484','#36596b','#ffebc2','#c85449','#163c45'],
  ['#cde4e0','#fff1a7','#97b4a2','#547964','#355b5d','#f9f0bb','#ae5640','#183b36'],
  ['#c4c9e9','#f6ccd8','#a680b6','#71577b','#51527c','#fbf2d3','#b94e68','#232645'],
  ['#e8b7ce','#fae3a3','#ba878f','#936678','#375d67','#f5edbc','#a7415b','#253441'],
  ['#aaccdf','#f2e4ad','#73b8b4','#527fa0','#36587d','#fff0c2','#be644c','#273c58'],
  ['#bedbcf','#f2d778','#90a876','#627f62','#4b776e','#f1eed3','#9b5141','#28453e'],
];

function Prop({ kind, changed, light, warm, dark }) {
  const color = changed ? warm : light;
  if (kind === 0) return <><path d="M12 3v20" stroke={dark} strokeWidth="2"/><path d={changed ? 'M13 3l10 8-10 6z' : 'M13 4h12v10H13z'} fill={color}/></>;
  if (kind === 1) return <><path d="M3 16h23l-5 7H9z" fill={dark}/><path d={changed ? 'M14 2v12H3z' : 'M14 2l10 12H14z'} fill={color}/></>;
  if (kind === 2) return <><path d="M7 22h15l-3-17H10z" fill={color}/><path d={changed ? 'M6 7l8-6 9 6z' : 'M6 7l3-5h11l3 5z'} fill={dark}/><rect x="12" y="11" width="5" height="4" rx="1" fill={dark}/></>;
  if (kind === 3) return <><path d="M3 22h24L15 5z" fill={color}/><path d={changed ? 'M17 22V10l7 12z' : 'M11 22l4-9 4 9z'} fill={dark}/></>;
  if (kind === 4) return <><path d="M3 13Q9 4 15 13Q21 4 27 13" fill="none" stroke={color} strokeWidth="3" strokeLinecap="round"/>{changed && <path d="M6 21q5-7 10 0 5-7 10 0" fill="none" stroke={color} strokeWidth="2"/>}</>;
  if (kind === 5) return <><path d="M15 19v6" stroke={dark} strokeWidth="3"/><path d={changed ? 'M4 20L15 2l11 18z' : 'M5 20l6-8H8L15 2l7 10h-3l6 8z'} fill={color}/></>;
  if (kind === 6) return <><circle cx="15" cy="12" r={changed ? 9 : 6} fill={color}/><path d="M15 1v3m0 16v3M3 12h3m18 0h3" stroke={dark} strokeWidth="1.5"/></>;
  return <><path d="M3 21h24M7 21v-7l8-9 8 9v7" stroke={color} strokeWidth="3" fill="none"/><path d={changed ? 'M12 21v-7h6v7' : 'M14 11h3v5h-3z'} fill={color}/></>;
}

export default function VisualArt({ art, tile, changed = [] }) {
  const [sky, sun, far, near, water, light, warm, dark] = palettes[art.palette];
  const view = tile === undefined ? '0 0 240 180' : [(tile % 4) * 60, Math.floor(tile / 4) * 60, 60, 60].join(' ');
  return <svg viewBox={view} aria-hidden="true" focusable="false" shapeRendering="geometricPrecision">
    <path fill={sky} d="M0 0h240v180H0z"/>
    <circle cx={art.sun} cy="49" r="33" fill={sun} opacity=".8"/>
    <path d={'M0 89Q'+art.hills+' 13 103 102T240 77V180H0z'} fill={far}/>
    <path d="M0 111Q78 34 135 110T240 90V180H0z" fill={near}/>
    <path d="M0 130Q70 98 112 131T240 116V180H0z" fill={water}/>
    <path d="M3 167q24-7 49-3M75 155q16-8 47-3m32 12q34-10 76-5M0 142q9-4 40-2M165 139q18-5 62-5" stroke={light} fill="none" opacity=".35" strokeWidth="2"/>
    {art.props.map((kind, i) => (tile === undefined || tile === i) && <g key={i} transform={'translate('+((i%4)*60 + 10 + art.accents[i]*5)+' '+(Math.floor(i/4)*60+22)+')'}>
      <Prop kind={kind} changed={changed.includes(i)} light={light} warm={warm} dark={dark}/>
    </g>)}
  </svg>;
}

