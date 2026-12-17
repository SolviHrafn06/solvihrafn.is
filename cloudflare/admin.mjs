// Keep the inline script independent of helpers injected by Wrangler's bundler.
const browserAdmin = String.raw`(() => {
  const $ = (id) => document.getElementById(id);
  const song = $('song'), game = $('game'), notice = $('notice'), day = $('day');
  const settings = new Map();
  const iso = (time) => new Date(time).toISOString().slice(0, 10);
  day.min = day.value = iso(Date.now() + 86400000);
  async function call(path, body) {
    const response = await fetch('/admin/api/' + path, body ? {
      method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body),
    } : {});
    const data = await response.json();
    if (!response.ok) throw Error(data.error || 'Could not save your change.');
    return data;
  }
  function showGame() {
    const state = settings.get($('game-id').value);
    $('hidden').checked = Boolean(state?.hidden);
    $('featured').checked = Boolean(state?.featured);
  }
  async function refresh() {
    const data = await call('state');
    const select = $('game-id'), old = select.value;
    select.replaceChildren(...data.catalog.map(({id,name}) => new Option(name, id)));
    if (old) select.value = old;
    settings.clear();
    data.games.forEach(row => settings.set(row.id, row));
    showGame();
    const overrides = new Map(data.songs.map(song => [song.day, song]));
    const next = data.schedule.find(pick => !pick.title && !overrides.has(pick.day));
    $('coverage').textContent = next ? 'First date still to fill · ' + next.day : 'The next 30 days are ready.';
    $('fill').hidden = !data.schedule.some(pick => !pick.title);
    $('calendar').replaceChildren(...data.schedule.map(pick => {
      const row = document.createElement('li');
      const override = overrides.get(pick.day);
      const {title, artist} = override ?? pick;
      row.textContent = pick.day + ' · ' + (override ? 'Manual' : pick.source) +
        (title ? ' · ' + title + ' — ' + artist : '');
      return row;
    }));
    $('scheduled').replaceChildren(...data.songs.map(({day, title, artist}) => {
      const row = document.createElement('li');
      const label = document.createElement('span');
      label.textContent = day + ' · ' + title + ' — ' + artist;
      const remove = document.createElement('button');
      remove.type = 'button'; remove.textContent = 'Remove';
      remove.onclick = () => act(async () => {
        if (!confirm('Remove this scheduled override?')) return;
        await call('song', {day, remove:true});
        return 'Removed. The original schedule will be used.';
      });
      row.append(label, remove);
      return row;
    }));
    if (!data.songs.length) {
      const empty = document.createElement('li');
      empty.textContent = 'No upcoming overrides.';
      $('scheduled').append(empty);
    }
  }
  async function act(fn) {
    notice.textContent = 'Working…';
    const buttons = [...document.querySelectorAll('button')];
    buttons.forEach(b => b.disabled = true);
    try {
      const message = await fn();
      await refresh();
      notice.textContent = message || '';
    } catch(e) { notice.textContent = e.message; }
    finally { buttons.forEach(b => b.disabled = false); }
  }
  $('fill').onclick = () => act(async () => {
    const result = await call('fill', {});
    return 'Added ' + result.added + ' automatic picks. Remaining slots · ' + result.remaining;
  });
  song.onsubmit = e => {
    e.preventDefault();
    act(async () => {
      const result = await call('song', {day:day.value, track:$('track').value.trim()});
      $('track').value = '';
      return 'Scheduled ' + result.title + ' by ' + result.artist + ' for ' + day.value + '.';
    });
  };
  game.onsubmit = e => {
    e.preventDefault();
    act(async () => {
      await call('game', {id:$('game-id').value, hidden:$('hidden').checked, featured:$('featured').checked});
      return 'Homepage settings saved.';
    });
  };
  $('game-id').onchange = showGame;
  $('hidden').onchange = () => { if ($('hidden').checked) $('featured').checked = false; };
  $('featured').onchange = () => { if ($('featured').checked) $('hidden').checked = false; };
  act(async () => '');
})();`;

export function adminPage(nonce, production = false) {
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Games admin${production ? '' : ' · Preview'}</title>
<style nonce="${nonce}">
:root{color-scheme:light;--ink:#203934;--paper:#faf6ed;--border:#cfdbd4;--green:#215b49}*{box-sizing:border-box}
body{margin:0;background:var(--paper);color:var(--ink);font:16px/1.55 system-ui,sans-serif}main{max-width:44rem;margin:auto;padding:2rem 1rem 4rem}
header{margin-bottom:1.4rem}h1,h2{line-height:1.15;margin:0 0 .7rem}h1{font-size:2.35rem}h2{font-size:1.35rem}
p{margin:.4rem 0 .8rem}section{background:#fffdf7;border:1px solid var(--border);border-radius:14px;padding:1rem 1.2rem;margin:1rem 0}
form{display:grid;gap:.7rem}label{display:grid;gap:.22rem;font-weight:600}.check{display:flex;align-items:center;gap:.4rem}
input,select,button{font:inherit;color:inherit}input:not([type=checkbox]),select{width:100%;min-width:0;border:1px solid #8fa99f;border-radius:8px;padding:.5rem;background:white}
button{justify-self:start;background:var(--green);color:white;padding:.55rem .9rem;border:0;border-radius:8px;cursor:pointer}button:disabled{opacity:.55}a{color:var(--green)}
#notice{min-height:1.6rem;font-weight:650}li{margin:.45rem 0}li button{margin-left:.65rem}
</style><main><header><a href="/">Back to games</a><h1>Games admin</h1><p>${production ? 'Live site. Changes apply to solvihrafn.is right away.' : 'Cloudflare preview. Changes here don’t affect solvihrafn.is.'}</p></header>
<p id="notice" role="status" aria-live="polite"></p>
<section><h2>Schedule a song</h2><p>Starts at midnight in Iceland. You can change future puzzles here without touching GitHub.</p><form id="song">
<label for="day">Date (Iceland time)<input id="day" type="date" required></label>
<label for="track">Deezer track link or ID<input id="track" required maxlength="160" placeholder="https://www.deezer.com/track/…"></label>
<button>Schedule song</button></form><h3>Upcoming overrides</h3><ul id="scheduled"></ul>
<p id="coverage"></p><button type="button" id="fill" hidden>Fill up to five open dates</button>
<details><summary>Next 30 days</summary><ol id="calendar"></ol></details></section>
<section><h2>Homepage games</h2><form id="game">
<label for="game-id">Game<select id="game-id" required></select></label>
<label class="check"><input id="featured" type="checkbox"> Feature in Today’s picks</label>
<label class="check"><input id="hidden" type="checkbox"> Hide from both homepages</label>
<p>Hiding a game leaves its direct link playable. Only one game can be featured.</p>
<button>Save game settings</button></form></section>
</main><script nonce="${nonce}">${browserAdmin}</script></html>`;
}
