'use client';
import {useEffect} from 'react';

export default function LegacyGameLink({href,locale}) {
  useEffect(()=>{window.location.replace(href);},[href]);
  return <main id='main' className='wrap fifty-main'><p><a href={href}>{locale==='is'?'Opna nýja leikinn':'Open the new game'}</a></p></main>;
}
