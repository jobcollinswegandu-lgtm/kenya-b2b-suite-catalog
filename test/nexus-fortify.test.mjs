import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('Nexus Portal HTML includes search bar, suite audit, backup button, and full repo mirrors', () => {
  const html = fs.readFileSync('public/index.html', 'utf8');
  assert.match(html, /id="searchBox"/);
  assert.match(html, /id="auditBadge"/);
  assert.match(html, /backupSuite\(\)/);
  assert.match(html, /jobcollinswegandu-lgtm/);
  assert.match(html, /gitlab\.com/);
});
