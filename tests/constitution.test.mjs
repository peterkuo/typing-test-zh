// The approved scope lives in KNOWLEDGE.md. Review a change against the
// previous independent copy before replacing this fingerprint.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8')
  .replace(/^\uFEFF/, '').replace(/\r\n/g, '\n');

test('keep-typing-test-zh | 中打對位與組字', () => {
  const plan = JSON.parse(read('tools/test-profile.json'));
  const source = plan.sources.find(s => s.id === 'keep-typing-test-zh');
  assert.equal(source?.kind, 'approved');
  assert.equal(source.source, 'docs/KNOWLEDGE.md');
  assert.equal(plan.status, 'confirmed');
  for (const id of ["main"]) {
    assert.ok(plan.tasks.find(t => t.id === id)?.sources.includes(source.id), 'Detached task ' + id);
  }
  const sections = read(source.source).split(/^## /m)
    .filter(s => s.startsWith(source.section + '\n'));
  assert.equal(sections.length, 1, 'Missing or ambiguous decision source');
  const digest = createHash('sha256').update(sections[0].trim()).digest('hex');
  assert.equal(digest, '3da984aa78380f8b7fcf35ff7e2594c617ee0f0e4d8b1a6aceda99bb72f914f9', '定案有變動。請比對上次核准的第一層及取代依據，不可自動更新指紋。');
  const page = read('index.html');
  for (const edge of ['extra-before', 'extra-after']) {
    assert.ok(page.includes('.ref-char.' + edge) && page.includes("+=\' " + edge + "\'"));
  }
});
