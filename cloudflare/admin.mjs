// Keep the inline script independent of helpers injected by Wrangler's bundler.
// String.raw: the browser script below must not use backticks or dollar-brace.
const browserAdmin = String.raw`(() => {
  const $ = (id) => document.getElementById(id);
  const song = $('song'), notice = $('notice'), day = $('day');
  const iso = (time) => new Date(time).toISOString().slice(0, 10);
  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  day.min = day.value = iso(Date.now() + 86400000);
  let state = null, sortKey = 'finished', sortDown = true;
  async function call(path, body) {
    const response = await fetch('/admin/api/' + path, body ? {
      method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body),
    } : {});
    const data = await response.json();
    if (!response.ok) throw Error(data.error || 'Could not save your change.');
    return data;
  }
  const percent = (part, whole) => whole ? Math.round(100 * part / whole) + '%' : '–';

  function overview(data, rows) {
    const sum = (key) => rows.reduce((total, row) => total + row[key], 0);
    const featured = rows.find(row => row.featured);
    const figures = [
      ['Finished today', sum('today')],
      ['Last 7 days', sum('week')],
      ['Last 30 days', sum('finished')],
      ['Solved, 30 days', percent(sum('solved'), sum('finished'))],
    ];
    $('figures').replaceChildren(...figures.map(([label, value]) => {
      const item = el('div', undefined, 'figure');
      item.append(el('strong', String(value)), el('span', label));
      return item;
    }));
    const today = data.today.song;
    $('today-song').textContent = today ? today.title + ' — ' + today.artist : 'No song today';
    $('featured-name').textContent = featured ? featured.name : 'None';
    $('hidden-count').textContent = rows.filter(row => row.hidden).length + ' of ' + rows.length;
  }

  function chart(data) {
    const byDay = new Map(data.daily.map(row => [row.day, row]));
    const end = Date.parse(data.today.day + 'T00:00:00Z');
    const days = Array.from({length: 30}, (_, i) => {
      const key = iso(end - (29 - i) * 86400000);
      return {day: key, finished: byDay.get(key)?.finished ?? 0, solved: byDay.get(key)?.solved ?? 0};
    });
    const top = Math.max(1, ...days.map(d => d.finished));
    const total = days.reduce((sum, d) => sum + d.finished, 0);
    $('chart').setAttribute('aria-label', 'Finished games per day for the last 30 days, ' + total + ' in total, at most ' + top + ' in one day.');
    $('chart-top').textContent = top;
    $('chart').replaceChildren(...days.map(d => {
      const bar = el('div', undefined, 'bar');
      bar.title = d.day + ' · ' + d.finished + ' finished · ' + d.solved + ' solved';
      bar.style.height = (100 * d.finished / top) + '%';
      const solved = el('div', undefined, 'solved');
      solved.style.height = d.finished ? (100 * d.solved / d.finished) + '%' : '0';
      bar.append(solved);
      return bar;
    }));
    $('chart-start').textContent = days[0].day;
    $('chart-end').textContent = days[29].day;
  }

  function gameRows(data) {
    const played = new Map(data.played.map(row => [row.game, row]));
    const settings = new Map(data.games.map(row => [row.id, row]));
    return data.catalog.map(game => {
      const stats = played.get(game.id);
      return {
        ...game,
        today: 0, week: 0, finished: 0, solved: 0, ...stats,
        rate: stats ? stats.solved / stats.finished : -1,
        featured: Boolean(settings.get(game.id)?.featured),
        hidden: Boolean(settings.get(game.id)?.hidden),
      };
    });
  }

  function table() {
    const query = $('search').value.trim().toLowerCase();
    const rows = gameRows(state)
      .filter(row => !query || row.name.toLowerCase().includes(query) || row.id.includes(query))
      .sort((a, b) => {
        const order = sortKey === 'name' ? a.name.localeCompare(b.name, 'is') : a[sortKey] - b[sortKey];
        return (sortDown ? -order : order) || a.name.localeCompare(b.name, 'is');
      });
    document.querySelectorAll('[data-sort]').forEach(button => {
      const th = button.closest('th');
      if (button.dataset.sort === sortKey) th.setAttribute('aria-sort', sortDown ? 'descending' : 'ascending');
      else th.removeAttribute('aria-sort');
    });
    $('game-count').textContent = rows.length + ' of ' + state.catalog.length + ' games';
    $('games').replaceChildren(...rows.map(row => {
      const tr = el('tr');
      if (row.hidden) tr.className = 'is-hidden';
      const name = el('td');
      const link = el('a', row.name);
      link.href = row.href;
      name.append(link);
      tr.append(name);
      for (const value of [row.today, row.week, row.finished, percent(row.solved, row.finished)]) tr.append(el('td', String(value), 'num'));
      const featured = el('input');
      featured.type = 'radio'; featured.name = 'featured'; featured.checked = row.featured; featured.disabled = row.hidden;
      featured.setAttribute('aria-label', 'Feature ' + row.name);
      featured.onchange = () => act(async () => {
        await call('game', {id: row.id, hidden: false, featured: true});
        return row.name + ' is now featured.';
      });
      const hidden = el('input');
      hidden.type = 'checkbox'; hidden.checked = row.hidden;
      hidden.setAttribute('aria-label', 'Hide ' + row.name);
      hidden.onchange = () => act(async () => {
        await call('game', {id: row.id, hidden: hidden.checked, featured: hidden.checked ? false : row.featured});
        return row.name + (hidden.checked ? ' is hidden from both homepages.' : ' is shown again.');
      });
      for (const input of [featured, hidden]) {
        const cell = el('td', undefined, 'toggle');
        cell.append(input);
        tr.append(cell);
      }
      return tr;
    }));
    $('games-empty').hidden = rows.length > 0;
    $('clear-featured').hidden = !state.games.some(row => row.featured);
  }

  function songs(data) {
    const overrides = new Map(data.songs.map(song => [song.day, song]));
    const next = data.schedule.find(pick => !pick.title && !overrides.has(pick.day));
    $('coverage').textContent = next ? 'First date still to fill · ' + next.day : 'The next 30 days are ready.';
    $('fill').hidden = !data.schedule.some(pick => !pick.title);
    $('calendar').replaceChildren(...data.schedule.map(pick => {
      const override = overrides.get(pick.day);
      const {title, artist} = override ?? pick;
      return el('li', pick.day + ' · ' + (override ? 'Manual' : pick.source) + (title ? ' · ' + title + ' — ' + artist : ''));
    }));
    $('scheduled').replaceChildren(...data.songs.map(({day, title, artist}) => {
      const row = el('li');
      const remove = el('button', 'Remove', 'quiet');
      remove.type = 'button';
      remove.onclick = () => act(async () => {
        if (!confirm('Remove this scheduled override?')) return;
        await call('song', {day, remove: true});
        return 'Removed. The original schedule will be used.';
      });
      row.append(el('span', day + ' · ' + title + ' — ' + artist), remove);
      return row;
    }));
    if (!data.songs.length) $('scheduled').append(el('li', 'No upcoming overrides.'));
  }

  async function refresh() {
    state = await call('state');
    overview(state, gameRows(state));
    chart(state);
    table();
    songs(state);
  }
  async function act(fn) {
    notice.textContent = 'Working…';
    const controls = [...document.querySelectorAll('button, #games input')];
    controls.forEach(c => c.disabled = true);
    try {
      const message = await fn();
      await refresh();
      notice.textContent = message || '';
    } catch(e) {
      notice.textContent = e.message;
      if (state) table();
    } finally { controls.forEach(c => { if (c.isConnected) c.disabled = false; }); }
  }
  document.querySelectorAll('[data-sort]').forEach(button => button.onclick = () => {
    sortDown = button.dataset.sort === sortKey ? !sortDown : button.dataset.sort !== 'name';
    sortKey = button.dataset.sort;
    table();
  });
  $('search').oninput = () => state && table();
  $('clear-featured').onclick = () => act(async () => {
    const featured = state.games.find(row => row.featured);
    await call('game', {id: featured.id, hidden: false, featured: false});
    return 'No game is featured now.';
  });
  $('refresh').onclick = () => act(async () => 'Updated.');
  $('fill').onclick = () => act(async () => {
    const result = await call('fill', {});
    return 'Added ' + result.added + ' automatic picks. Remaining slots · ' + result.remaining;
  });
  song.onsubmit = e => {
    e.preventDefault();
    act(async () => {
      const result = await call('song', {day: day.value, track: $('track').value.trim()});
      $('track').value = '';
      return 'Scheduled ' + result.title + ' by ' + result.artist + ' for ' + day.value + '.';
    });
  };
  act(async () => '');
})();`;

export function adminPage(nonce, production = false) {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Games admin${production ? '' : ' · Preview'}</title>
<style nonce="${nonce}">
:root{color-scheme:light;--ink:#203934;--muted:#5b7169;--paper:#faf6ed;--card:#fffdf7;--border:#cfdbd4;--green:#215b49;--pale:#a9c9b9}*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.55 system-ui,sans-serif}main{max-width:62rem;margin:auto;padding:2rem 1rem 4rem}
header{display:flex;flex-wrap:wrap;align-items:end;justify-content:space-between;gap:.5rem 1rem;margin-bottom:1rem}header p{margin:0;color:var(--muted)}
h1,h2,h3{line-height:1.15;margin:0 0 .7rem}h1{font-size:2.35rem;margin:.3rem 0}h2{font-size:1.35rem}h3{font-size:1.05rem;margin-top:1.2rem}
p{margin:.4rem 0 .8rem}.hint{color:var(--muted);font-size:.92rem}a{color:var(--green)}
section{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:1rem 1.2rem;margin:1rem 0}
.split{display:grid;gap:1rem;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)}.split>section{margin:0}
form{display:grid;gap:.7rem}label{display:grid;gap:.22rem;font-weight:600}
input,select,button{font:inherit;color:inherit}input:not([type=checkbox]):not([type=radio]),select{width:100%;min-width:0;border:1px solid #8fa99f;border-radius:8px;padding:.5rem;background:white}
input[type=checkbox],input[type=radio]{width:1.15rem;height:1.15rem;accent-color:var(--green);cursor:pointer}
button{justify-self:start;background:var(--green);color:white;padding:.55rem .9rem;border:0;border-radius:8px;cursor:pointer}button:disabled,input:disabled{opacity:.5;cursor:default}
button.quiet{background:none;color:var(--green);border:1px solid var(--border);padding:.3rem .7rem}
:focus-visible{outline:3px solid #e0a43a;outline-offset:2px}
#notice{min-height:1.6rem;font-weight:650;margin:0}li{margin:.45rem 0}li button{margin-left:.65rem}
.figures{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:.6rem;margin:.2rem 0 1rem}
.figure{display:grid;padding:.6rem .8rem;border-radius:10px;background:#eef4ef}.figure strong{font-size:1.9rem;line-height:1.1;font-variant-numeric:tabular-nums}.figure span{color:var(--muted);font-size:.9rem}
.facts{display:grid;grid-template-columns:auto 1fr;gap:.25rem 1rem;margin:0}.facts dt{color:var(--muted)}.facts dd{margin:0;font-weight:600}
.chart-wrap{display:grid;grid-template-columns:auto 1fr;gap:.4rem}.axis{color:var(--muted);font-size:.8rem;align-self:start}
#chart{display:flex;align-items:flex-end;gap:3px;height:9rem;border-bottom:1px solid var(--border)}
.bar{flex:1;min-height:1px;background:var(--pale);border-radius:3px 3px 0 0;display:flex;align-items:flex-end;overflow:hidden}.solved{width:100%;background:var(--green)}
.chart-dates{grid-column:2;display:flex;justify-content:space-between;color:var(--muted);font-size:.8rem}
.legend{display:flex;gap:1rem;color:var(--muted);font-size:.85rem;margin:.6rem 0 0}.legend span::before{content:"";display:inline-block;width:.75rem;height:.75rem;border-radius:2px;margin-right:.35rem;vertical-align:-1px;background:var(--pale)}.legend .s::before{background:var(--green)}
.tools{display:flex;flex-wrap:wrap;gap:.6rem;align-items:center;margin-bottom:.6rem}.tools input{max-width:20rem}.tools .hint{margin:0}
.table-wrap{max-height:34rem;overflow:auto;border:1px solid var(--border);border-radius:10px}
table{width:100%;border-collapse:collapse;font-size:.95rem}th,td{padding:.4rem .6rem;border-bottom:1px solid var(--border);text-align:left}
thead th{position:sticky;top:0;background:#eef4ef;z-index:1;font-weight:650;white-space:nowrap}
th button{background:none;color:inherit;padding:0;font-weight:inherit;border-radius:4px}th[aria-sort] button::after{content:" ↓"}th[aria-sort=ascending] button::after{content:" ↑"}
.num{text-align:right;font-variant-numeric:tabular-nums}thead th.num{text-align:right}.toggle{text-align:center}thead th.toggle{text-align:center}
tbody tr:hover{background:#f4f8f5}tr.is-hidden a{color:var(--muted);text-decoration:line-through}
@media (max-width:760px){.split{grid-template-columns:1fr}.figures{grid-template-columns:repeat(2,minmax(0,1fr))}}
</style><main><header><div><a href="/">Back to games</a><h1>Games admin</h1><p>${production ? 'Live site. Changes apply to solvihrafn.is right away.' : 'Cloudflare preview. Changes here don’t affect solvihrafn.is.'}</p></div>
<button type="button" id="refresh" class="quiet">Refresh</button></header>
<p id="notice" role="status" aria-live="polite"></p>
<section aria-labelledby="overview-title"><h2 id="overview-title">Overview</h2><div class="figures" id="figures"></div>
<dl class="facts"><dt>Today’s song</dt><dd id="today-song"></dd><dt>Featured game</dt><dd id="featured-name"></dd><dt>Hidden games</dt><dd id="hidden-count"></dd></dl></section>
<div class="split">
<section aria-labelledby="chart-title"><h2 id="chart-title">Finished games per day</h2>
<div class="chart-wrap"><span class="axis" id="chart-top"></span><div id="chart" role="img"></div><div class="chart-dates"><span id="chart-start"></span><span id="chart-end"></span></div></div>
<p class="legend"><span class="s">Solved</span><span>Gave up</span></p>
<p class="hint">All games and both languages. Each browser counts once per game per day. Results are kept for 34 days.</p></section>
<section aria-labelledby="song-title"><h2 id="song-title">Schedule a song</h2><p class="hint">Starts at midnight in Iceland.</p><form id="song">
<label for="day">Date (Iceland time)<input id="day" type="date" required></label>
<label for="track">Deezer track link or ID<input id="track" required maxlength="160" placeholder="https://www.deezer.com/track/…"></label>
<button>Schedule song</button></form><h3>Upcoming overrides</h3><ul id="scheduled"></ul>
<p id="coverage"></p><button type="button" id="fill" hidden>Fill up to five open dates</button>
<details><summary>Next 30 days</summary><ol id="calendar"></ol></details></section>
</div>
<section aria-labelledby="games-title"><h2 id="games-title">Games</h2>
<p class="hint">Click a column to sort. Featured shows the game in Today’s picks; hidden games leave both homepages but their links still work.</p>
<div class="tools"><input id="search" type="search" placeholder="Search games" aria-label="Search games"><p class="hint" id="game-count" aria-live="polite"></p>
<button type="button" id="clear-featured" class="quiet" hidden>Clear featured</button></div>
<div class="table-wrap"><table><thead><tr>
<th scope="col"><button type="button" data-sort="name">Game</button></th>
<th scope="col" class="num"><button type="button" data-sort="today">Today</button></th>
<th scope="col" class="num"><button type="button" data-sort="week">7 days</button></th>
<th scope="col" class="num"><button type="button" data-sort="finished">30 days</button></th>
<th scope="col" class="num"><button type="button" data-sort="rate">Solved</button></th>
<th scope="col" class="toggle">Featured</th><th scope="col" class="toggle">Hidden</th>
</tr></thead><tbody id="games"></tbody></table></div>
<p id="games-empty" hidden>No games match your search.</p></section>
</main><script nonce="${nonce}">${browserAdmin}</script></html>`;
}
