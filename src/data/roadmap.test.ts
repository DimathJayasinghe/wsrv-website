import { test } from 'node:test';
import assert from 'node:assert/strict';
import { roadmap, statusLabel } from './roadmap.ts';

test('every roadmap entry quotes a repo document and has a known status', () => {
  assert.ok(roadmap.length >= 6);
  for (const item of roadmap) {
    assert.ok(['planned', 'later', 'not-planned', 'help-wanted'].includes(item.status), item.title);
    assert.match(item.source, /^(README|CONTRIBUTING)\.md|^docs\/[A-Z_]+\.md/, `${item.title} must cite a repo doc`);
    assert.ok(item.quote.length > 10, `${item.title} must carry the repo's own words`);
    assert.doesNotMatch(item.quote + item.title, /\b20\d\d-\d\d-\d\d\b|\bQ[1-4]\b/, `${item.title}: no invented dates`);
  }
});

test('every status has a label', () => {
  assert.equal(statusLabel['not-planned'], 'Out of scope for v1');
  assert.equal(statusLabel.later, 'Not built yet');
});
