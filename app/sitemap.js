export const dynamic = 'force-static';
import { dailyGames, gameVersions } from './daily-catalog';
const origin = 'https://solvihrafn.is';
export default function sitemap() {
  return ['/', '/is/', '/about/', '/privacy/', '/is/um/', '/is/personuvernd/', ...dailyGames.flatMap(game => [game.href, gameVersions[game.id].en].filter(Boolean))].map(path => ({url: origin + path}));
}
