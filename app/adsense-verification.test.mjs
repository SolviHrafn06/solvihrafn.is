import test from 'node:test';
import assert from 'node:assert/strict';
import { adsenseVerification } from './adsense-verification.mjs';

test('adds only the Google verification meta field for a valid publisher ID', () => {
  const result = { 'google-adsense-account': 'ca-pub-1234567890123456' };
  assert.deepEqual(adsenseVerification('pub-1234567890123456'), result);
  assert.deepEqual(adsenseVerification(' ca-pub-1234567890123456 '), result);
});

test('emits nothing when missing, malformed, or given an entire HTML snippet', () => {
  for (const value of [undefined, null, "", "pub-123", 123, "<script>pub-1234567890123456</script>"]) {
    assert.deepEqual(adsenseVerification(value), {});
  }
});
