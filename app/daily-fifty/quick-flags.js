export function Flag({code,label}) {
  const red='#d02239',white='#fff',blue='#164885',green='#137648',gold='#ffc82e',black='#171717';
  const h=(colors)=>colors.map((c,i)=><rect key={i} x="0" y={60*i/colors.length} width="90" height={60/colors.length} fill={c}/>);
  const v=(colors)=>colors.map((c,i)=><rect key={i} x={90*i/colors.length} y="0" width={90/colors.length} height="60" fill={c}/>);
  const circle=(x,y,r,fill)=><circle cx={x} cy={y} r={r} fill={fill}/>;
  const nordic=(base,outer,inner)=><>{h([base])}<path d="M0 30h90M33 0v60" stroke={outer} strokeWidth={inner?11:10}/>{inner&&<path d="M0 30h90M33 0v60" stroke={inner} strokeWidth="5"/>}</>;
  const star=(cx,cy,r,fill,n=5,rotate=0)=><polygon fill={fill} points={Array.from({length:n*2},(_,i)=>{
    const a=Math.PI*i/n-Math.PI/2+rotate, d=i%2?r*.4:r;
    return (cx+Math.cos(a)*d)+','+(cy+Math.sin(a)*d);
  }).join(' ')}/>;
  const serration=(bg,count)=> <>{h([bg])}<polygon fill={white} points={'0,0 26,0 '+Array.from({length:count*2},(_,i)=>(i%2?26:38)+','+(i+1)*60/(count*2)).join(' ')+' 0,60'}/></>;
  let content;
  switch(code) {
    case 'is': content=nordic('#075097',white,red);break;
    case 'no': content=nordic('#b41c31',white,'#132551');break;
    case 'dk': content=nordic('#bc1939',white);break;
    case 'fi': content=nordic(white,'#164783');break;
    case 'se': content=nordic('#006ca8','#ffca27');break;
    case 'fr': content=v(['#183476',white,red]);break;
    case 'ie': content=v(['#158252',white,'#f17e34']);break;
    case 'it': content=v(['#148355',white,red]);break;
    case 'ng': content=v(['#11845f',white,'#11845f']);break;
    case 'ro': content=v(['#122f75','#ffcf25','#d21b37']);break;
    case 'be': content=v([black,'#fbd33a',red]);break;
    case 'de': content=h([black,'#d11e2e','#ffc938']);break;
    case 'nl': content=h(['#ac2331',white,'#234887']);break;
    case 'at': content=h(['#e01d42',white,'#e01d42']);break;
    case 'pl': content=h([white,'#dc2449']);break;
    case 'id': content=h(['#e42a33',white]);break;
    case 'ua': content=h(['#1261b2','#ffcf1b']);break;
    case 'ee': content=h(['#4c95e0',black,white]);break;
    case 'hu': content=h(['#cc3549',white,'#49794c']);break;
    case 'bg': content=h([white,'#209a67','#d72639']);break;
    case 'lt': content=h(['#f5ba27','#19764c','#c53742']);break;
    case 'lv': content=<>{h(['#9b2136'])}<path d="M0 30h90" stroke={white} strokeWidth="12"/></>;break;
    case 'jp': content=<>{h([white])}{circle(45,30,14,'#bc183b')}</>;break;
    case 'bd': content=<>{h(['#08704e'])}{circle(40,30,16,'#f03348')}</>;break;
    case 'ch': content=<>{h(['#dd1b26'])}<path d="M45 14v32M29 30h32" stroke={white} strokeWidth="10"/></>;break;
    case 'cz': content=<>{h([white,'#d42538'])}<path d="M0 0 42 30 0 60Z" fill="#194a8b"/></>;break;
    case 'bh': content=serration('#d82338',5);break;
    case 'qa': content=serration('#842447',9);break;
    case 'ma': content=<>{h(['#c62138'])}<path d="m45 18 7 22-19-14h24L38 40Z" stroke="#197449" strokeWidth="1.8" fill="none"/></>;break;
    case 'br': content=<>{h(['#16864d'])}<path d="M45 8 78 30 45 52 12 30Z" fill={gold}/>{circle(45,30,13,blue)}<path d="M33 27q13-2 24 8" stroke={white} strokeWidth="2.2" fill="none"/></>;break;
    case 'vn': content=<>{h(['#d92533'])}{star(45,30,17,gold)}</>;break;
    case 'tr': content=<>{h(['#de2338'])}{circle(35,30,15,white)}{circle(39,30,12,'#de2338')}{star(53,30,7,white,5,Math.PI/2)}</>;break;
    case 'il': content=<>{h([white])}<path d="M0 12h90M0 48h90" stroke="#2457a9" strokeWidth="5"/><path d="m45 20 9 15H36Zm0 20-9-15h18Z" stroke="#2457a9" strokeWidth="1.5" fill="none"/></>;break;
    case 'gr': content=<>{h(['#2764ae',white,'#2764ae',white,'#2764ae',white,'#2764ae',white,'#2764ae'])}<rect width="33.33" height="33.33" fill="#2764ae"/><path d="M0 16.67h33.33M16.67 0v33.33" stroke={white} strokeWidth="6.67"/></>;break;
    case 'es': content=<>{h(['#ae1734'])}<path d="M0 30h90" stroke="#ffc72b" strokeWidth="30"/><path d="M23 28h10v10l-5 3-5-3Z" fill="#a8213e"/><path d="M23 26h10" stroke="#a8213e" strokeWidth="2"/></>;break;
    case 'ar': content=<>{h(['#79bde8',white,'#79bde8'])}{star(45,30,8,'#e9a635',16)}{circle(45,30,4,'#efb957')}</>;break;
    case 'so': content=<>{h(['#4498db'])}{star(45,30,12,white)}</>;break;
    case 'pk': content=<>{h(['#135332'])}<rect width="22" height="60" fill={white}/>{circle(54,33,16,white)}{circle(59,28,14,'#135332')}{star(64,23,7,white,5,.45)}</>;break;
    case 'jm': content=<>{h(['#16964a'])}<path d="M0 0 45 30 0 60ZM90 0 45 30l45 30Z" fill={black}/><path d="M0 0 90 60M90 0 0 60" stroke="#ffd432" strokeWidth="8"/></>;break;
    case 'mv': content=<>{h(['#d5293d'])}<rect x="16" y="12" width="58" height="36" fill="#1a8051"/>{circle(46,30,12,white)}{circle(51,30,11,'#1a8051')}</>;break;
  }
  return <svg className="quick-flag" viewBox="0 0 90 60" role="img" aria-label={label}>{content}</svg>;
}
