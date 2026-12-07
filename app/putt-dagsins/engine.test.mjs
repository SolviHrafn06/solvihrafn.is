import assert from 'node:assert/strict';
import { test } from 'node:test';
import { challenge, holes, inside, pullAim, shot, solution } from './engine.mjs';
const routes = [
  [[281,270],[280,185],[82,184],[80,70]],
  [[75,234],[286,232],[284,143],[89,142],[86,64]],
  [[73,328],[70,103],[177,90]],
  [[76,207],[121,197],[121,115]],
  [[120,334],[239,336]],
  [[288,282],[291,193],[69,190],[66,99]],
  [[113,301],[301,311]],
  [[181,277],[182,191],[288,183],[287,90]],
  [[89,98],[184,95],[183,314]],
  [[60,244],[254,241],[255,142],[81,138],[77,56]],
  [[101,296],[174,282],[175,133],[278,128]],
  [[306,301],[306,214],[51,212],[54,111]],
];

function aim(at, to) {
  return Math.atan2(to[0] - at[0], at[1] - to[1]) * 180 / Math.PI;
}
for (const [i, hole] of holes.entries()) test('Playable: ' + hole.name, () => {
  assert.ok(inside(hole.tee, hole));
  assert.ok(inside(hole.cup, hole));
  let at = hole.tee, sunk = false;
  for (const to of [...routes[i], hole.cup]) {
    const angle = aim(at, to);
    let best = Infinity, next;
    for (let p = 4; p <= 100; p++) {
      const r = shot(hole, at, angle, p);
      assert.ok(inside(r.point, hole));
      if (r.hit) { sunk = true; break; }
      const distance = Math.hypot(r.point[0] - to[0], r.point[1] - to[1]);
      if (distance < best) { best = distance; next = r.point; }
    }
    if (sunk) break;
    assert.ok(best < 9, 'Could not reach coordinate ' + to + ' from ' + at + ' (closest miss: ' + best + ')');
    at = next;
  }
  assert.ok(sunk);
});
test('Headings and power use pullback direction', () => {
  assert.deepEqual(pullAim([60,60], [60,145]), { angle: 0, power: 100 });
  assert.deepEqual(pullAim([60,60], [20,60]), { angle: 90, power: 47 });
  assert.deepEqual(pullAim([60,60], [60,60]), { angle: 180, power: 0 });
});
test('Daily holes are stable and consecutive dates differ', () => {
  assert.strictEqual(challenge('2026-12-05'), challenge('2026-12-05'));
  assert.notStrictEqual(challenge('2026-12-05'), challenge('2026-12-06'));
});
test('Walls bounce, not clip', () => {
  const r = shot(holes[2], [180, 306], 0, 36);
  assert.ok(r.frames.every(p => inside(p, holes[2])));
  const min = Math.min(...r.frames.map(p => p[1]));
  assert.ok(min < 291 && r.point[1] > min + 10);
});


for (const hole of holes) test('Reveal is playable from the tee: ' + hole.name, () => {
  const guide = solution(hole);
  let point = hole.tee;
  for (const [i, step] of guide.entries()) {
    assert.ok(Number.isInteger(step.angle) && step.angle >= 0 && step.angle <= 359);
    assert.ok(Number.isInteger(step.power) && step.power >= 4 && step.power <= 100);
    const next = shot(hole, point, step.angle, step.power);
    assert.deepEqual(step.frames, next.frames);
    assert.ok(step.frames.every(frame => inside(frame, hole)));
    assert.equal(next.hit, i === guide.length - 1);
    point = next.point;
  }
  assert.deepEqual(point, hole.cup);
});
