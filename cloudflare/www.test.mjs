import test from 'node:test';
import assert from 'node:assert/strict';
import www from './www.mjs';

test('www redirects both protocols to the fixed HTTPS host and preserves game links', () => {
  for (const protocol of ['http', 'https']) {
    for (const path of ['/', '/is/', '/daily-song/?day=1&value=a%20b', '/lag-dagsins/', '//example.com/']) {
      const response = www.fetch(new Request(protocol + '://www.solvihrafn.is' + path));
      assert.equal(response.status, 301);
      assert.equal(response.headers.get('Location'), 'https://solvihrafn.is' + path);
    }
  }
});
