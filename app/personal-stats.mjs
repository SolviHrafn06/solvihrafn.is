import {readDailyStatuses} from './daily-progress.mjs';

const datedSave = /^(?:daily-game:[^:]+:|lag-dagsins:|wiki-hlaup:|skak-dagsins:|fyrst:)(\d{4}-\d{2}-\d{2})(?::|$)/;
export const shiftDay = (day, offset) => new Date(Date.parse(day) + offset * 86_400_000).toISOString().slice(0, 10);

export function personalStats(storage, today) {
  const byDate = new Map();
  for (let i = 0; i < storage.length; i++) {
    const key = storage.key(i);
    const day = key?.match(datedSave)?.[1];
    if (!day || day > today || new Date(day).toJSON()?.slice(0, 10) !== day) continue;
    if (!byDate.has(day)) byDate.set(day, new Map());
    byDate.get(day).set(key, storage.getItem(key));
  }

  const days = new Map();
  let solved = 0, finished = 0, longest = 0, streak = 0, latest, record = 0;
  for (const day of [...byDate.keys()].sort()) {
    const saves = byDate.get(day);
    const keys = [...saves.keys()];
    const statuses = readDailyStatuses({length:keys.length, key:i=>keys[i], getItem:key=>saves.get(key)}, day);
    const results = Object.entries(statuses).filter(([, status]) => status === 'solved' || status === 'ended');
    if (!results.length) continue;
    days.set(day, new Map(results));
    finished += results.length;
    solved += results.filter(([, status]) => status === 'solved').length;
    record = Math.max(record, results.length);
    streak = latest === shiftDay(day, -1) ? streak + 1 : 1;
    longest = Math.max(longest, streak);
    latest = day;
  }
  const current = latest === today || latest === shiftDay(today, -1) ? streak : 0;
  return {days, current, longest, finished, solved, record};
}
