import test from 'node:test';
import assert from 'node:assert/strict';
import { packItems, rustSource, START_CAPACITY } from './lab-rust.mjs';

test('Rust backpack skips items that do not fit and continues in order', () => {
  const small = packItems(3);
  assert.deepEqual(small.picked.filter(item => item.fits).map(item => item.name), ['Vatn', 'Vasaljós']);
  assert.equal(small.used, 3);
  assert.equal(packItems(START_CAPACITY).used, 7);
  assert.equal(packItems(10).used, 10);
  assert.equal(packItems(0).used, 0);
});

test('Rust download uses the same capacity and items as the preview', () => {
  const code = rustSource(3);
  assert.match(code, /let capacity: u32 = 3;/);
  for (const item of packItems(3).picked) {
    assert.ok(code.includes('name: "' + item.name + '", weight: ' + item.weight));
  }
});

