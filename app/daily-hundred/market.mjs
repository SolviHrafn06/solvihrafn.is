export const OPENING_CASH = 100_000;
export const SESSION_MS = 300_000;
export const TICK_MS = 2500;
export const CLOSE_TICK = SESSION_MS / TICK_MS;
export const companies = [
  { ticker: 'VOLT', name: 'Volt Forge', sector: { en: 'Batteries', is: 'Rafhlöður' }, open: 1790, noise: 115, color: '#5bd4be' },
  { ticker: 'ORBT', name: 'Orbital', sector: { en: 'Satellites', is: 'Gervihnettir' }, open: 4620, noise: 164, color: '#b4adff' },
  { ticker: 'GLDN', name: 'Golden Harvest', sector: { en: 'Food', is: 'Matvæli' }, open: 2690, noise: 64, color: '#f3bf79' },
  { ticker: 'HBR', name: 'Harbor Lines', sector: { en: 'Shipping', is: 'Flutningar' }, open: 3340, noise: 92, color: '#78c8f8' },
  { ticker: 'PXEL', name: 'Pixel Foundry', sector: { en: 'Video games', is: 'Tölvuleikir' }, open: 2180, noise: 135, color: '#f898b4' },
];

const stories = [
  [{ en: 'Wins a contract for city buses', is: 'Semur um rafhlöður í strætisvagna' }, { en: 'Recalls a batch of batteries', is: 'Innköllun á gallaðri rafhlöðulotu' }],
  [{ en: 'Satellite launch succeeds', is: 'Gervihnetti komið á sporbraut' }, { en: 'Launch pushed back again', is: 'Geimskoti frestað á ný' }],
  [{ en: 'Record harvest beats forecasts', is: 'Metuppskera umfram spár' }, { en: 'Frost damages the harvest', is: 'Frost skemmir uppskeruna' }],
  [{ en: 'New ports sign long-term deals', is: 'Nýjar hafnir semja til langs tíma' }, { en: 'Strike shuts two ports', is: 'Verkfall lokar tveimur höfnum' }],
  [{ en: 'Demo takes off with players', is: 'Spilanlega prufan slær í gegn' }, { en: 'Flagship game delayed', is: 'Stærsta leiknum frestað' }],
];
function rng(seed) {
  let state = 2166136261;
  for (const char of seed) state = Math.imul(state ^ char.codePointAt(0), 16777619);
  return (low, high) => {
    state = (state + 0x6d2b79f5) | 0;
    let n = Math.imul(state ^ (state >>> 15), 1 | state);
    n = (n + Math.imul(n ^ (n >>> 7), 61 | n)) ^ n;
    return low + Math.floor(((n ^ (n >>> 14)) >>> 0) * (high - low + 1) / 4294967296);
  };
}
export function marketFor(seed) {
  const random = rng('market-v1:' + seed);
  const rows = [companies.map(stock => Math.floor(stock.open * random(9000, 11000) / 10_000))];
  const headlines = [];
  const order = [...companies.keys()];
  for (let i = order.length - 1; i > 0; i--) {
    const j = random(0, i); [order[i], order[j]] = [order[j], order[i]];
  }
  for (let slot = 0; slot < 9; slot++) {
    const index = order[slot % order.length], up = (slot + random(0, 1)) % 2 === 0;
    headlines.push({
      at: 4 + slot * 12 + random(0, 4),
      index, up, force: random(170, 370), length: random(4, 8),
      text: stories[index][up ? 0 : 1],
    });
  }
  // Prices move during the seconds *after* a report. A small common drift plus per-stock
  // noise and sector-specific swings keeps the headline useful without making it a sure bet.
  const phases = companies.map(() => random(0, 90));
  for (let tick = 1; tick <= CLOSE_TICK; tick++) {
    const common = random(-40, 40) + Math.round(31 * Math.sin(tick / 12));
    rows.push(rows[tick - 1].map((price, index) => {
      const { noise } = companies[index];
      const event = headlines.find(e => e.index === index && tick > e.at && tick <= e.at + e.length);
      const boost = event ? (event.up ? 1 : -1) * Math.round(event.force * (1 - (tick - event.at - 1) / (event.length + 2))) : 0;
      const change = common + random(-noise, noise) + Math.round(36 * Math.sin((tick + phases[index]) / 6)) + boost;
      return Math.max(200, Math.round(price * (10_000 + change) / 10_000));
    }));
  }
  return { rows, headlines };
}

export function tickAt(startedAt, now) {
  return Math.max(0, Math.min(CLOSE_TICK, Math.floor((now - startedAt) / TICK_MS)));
}
export function newPortfolio(now, seed) {
  return { startedAt: now, seed, cash: OPENING_CASH, holdings: companies.map(() => 0), journal: [], trades: 0, closedTick: null };
}
export const fee = total => total > 0 ? Math.ceil(total * 25 / 10_000) : 0;
export function maxBuy(cash, price) {
  if (price <= 0) return 0;
  let qty = Math.floor(cash / price);
  while (qty > 0 && qty * price + fee(qty * price) > cash) qty--;
  return qty;
}
export function buySize(cash, price, slice = 1) {
  return maxBuy(Math.floor(cash / slice), price);
}
export function sellSize(held, slice = 1) {
  return Math.min(held, Math.ceil(held / slice));
}
export function trade(portfolio, market, now, side, index, slice = 1) {
  if (!portfolio || portfolio.closedTick !== null ||
      !Number.isInteger(index) || index < 0 || index >= companies.length ||
      !['buy', 'sell'].includes(side) || ![1, 2, 4].includes(slice)) return null;
  const tick = tickAt(portfolio.startedAt, now);
  if (tick >= CLOSE_TICK) return null;
  const price = market.rows[tick][index], held = portfolio.holdings[index];
  const qty = side === 'buy' ? buySize(portfolio.cash, price, slice) : sellSize(held, slice);
  if (!qty) return null;
  const gross = qty * price, cost = fee(gross), holdings = [...portfolio.holdings];
  holdings[index] += side === 'buy' ? qty : -qty;
  return {
    ...portfolio, holdings,
    cash: portfolio.cash + (side === 'buy' ? -gross - cost : gross - cost),
    trades: portfolio.trades + 1,
    journal: [{ side, index, price, qty, tick }, ...portfolio.journal].slice(0, 12),
  };
}
export function equity(portfolio, quotes) {
  return portfolio.holdings.reduce((total, qty, i) => {
    const gross = qty * quotes[i];
    return total + gross - fee(gross);
  }, portfolio.cash);
}
export function closePortfolio(portfolio, market, tick) {
  const closedTick = Math.max(0, Math.min(CLOSE_TICK, tick));
  if (portfolio.closedTick !== null) return portfolio;
  return { ...portfolio, closedTick, final: equity(portfolio, market.rows[closedTick]) };
}
export function buyAndHold(market, tick) {
  return companies.map((_, i) => {
    const open = market.rows[0][i], close = market.rows[tick][i];
    const qty = maxBuy(OPENING_CASH, open), buy = qty * open, sell = qty * close;
    return OPENING_CASH - buy - fee(buy) + sell - fee(sell);
  });
}

