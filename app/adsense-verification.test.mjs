import test from 'node:test';
import assert from 'node:assert/strict';
import { adsenseScriptSrc, adsenseVerification } from './adsense-verification.mjs';

test('adds only the Google verification meta field for a valid publisher ID', () => {
  const result = { 'google-adsense-account': 'ca-pub-1234567890123456' };
  assert.deepEqual(adsenseVerification('pub-1234567890123456'), result);
  assert.deepEqual(adsenseVerification(' ca-pub-1234567890123456 '), result);
});

test('emits nothing when missing, malformed, or given an entire HTML snippet', () => {
  for (const value of [undefined, null, "", "pub-123", 123, "<script>pub-1234567890123456</script>"]) {
    assert.deepEqual(adsenseVerification(value), {});
    assert.equal(adsenseScriptSrc(value), null);
  }
});

test('builds the AdSense loader URL from a valid publisher ID', () => {
  assert.equal(adsenseScriptSrc('pub-1234567890123456'), 'https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-1234567890123456');
});
