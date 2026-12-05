'use client';
import { useEffect } from 'react';

const portfolioAnchors = new Set(['#profustofa', '#leikir', '#um']);
export default function PortfolioLinks() {
  useEffect(() => {
    function forward() {
      const { pathname, hash } = window.location;
      if (pathname === '/' && portfolioAnchors.has(hash)) window.location.replace('/verkefni/' + hash);
    }
    forward();
    window.addEventListener('hashchange', forward);
    return () => window.removeEventListener('hashchange', forward);
  }, []);
  return null;
}

