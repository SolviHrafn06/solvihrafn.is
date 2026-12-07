import { titleKey } from './race.mjs';

export const wikiResumeKey = 'wiki-hlaup:active:v1';
const maxHtml = 300000;
const maxLinks = 6000;
const maxPath = 10000;
const title = value => typeof value === 'string' && value.trim().length > 0 && value.length <= 512;

export function runElapsed(active, now) {
  return active.ms + (active.started === null ? 0 : Math.max(0, now - active.started));
}

export function packWikiRun(active, now) {
  const { race, practice, article, path } = active;
  return JSON.stringify({
    race, practice, path, ms: runElapsed(active, now),
    article: {
      title: article.title,
      revision: article.revision,
      html: article.html.slice(0, maxHtml),
      links: [...article.links.values()].slice(0, maxLinks),
    },
  });
}

export function readWikiRun(raw, date) {
  try {
    if (!raw || raw.length > 2700000) return null;
    const {race, practice, path, ms, article} = JSON.parse(raw);
    if (typeof practice !== 'boolean' || !title(race?.from) || !title(race.to) ||
        titleKey(race.from) === titleKey(race.to)) return null;
    if (!practice && (race.date !== date || !Number.isSafeInteger(race.day) || race.day < 1 ||
        !Array.isArray(race.ids) || race.ids.length !== 2 ||
        race.ids.some(id => !Number.isSafeInteger(id) || id < 1))) return null;
    if (!Array.isArray(path) || !path.length || path.length > maxPath ||
        !path.every(title) || !title(article?.title) ||
        titleKey(path.at(-1)) !== titleKey(article.title) ||
        titleKey(article.title) === titleKey(race.to) ||
        !Number.isFinite(ms) || ms < 0 || typeof article.html !== 'string' ||
        article.html.length > maxHtml || !Array.isArray(article.links) ||
        article.links.length > maxLinks || !article.links.every(title)) return null;
    return { race, practice, path, ms, started: null,
      article: {...article, links: new Map(article.links.map(link => [titleKey(link), link]))} };
  } catch { return null; }
}
