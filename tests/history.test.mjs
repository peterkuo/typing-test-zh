import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {versionOf} from '../tools/history.mjs';
const read=f=>readFileSync(f,'utf8');
test('history loads only when requested and is not precached',()=>{
  assert.match(read('index.html'),/src="\.\/versions\.js"/);
  assert.match(read('sw.js'),/\.\/versions\.js/);
  assert.doesNotMatch(read('sw.js'),/\.\/history\//);
  assert.match(read('versions.js'),/history\/index.json/);
  assert.ok(versionOf(read('index.html')));
});
test('historical releases are fixed, isolated and complete',()=>{
  const rows=JSON.parse(read('history/index.json'));
  const excluded=JSON.parse(read('tools/blocked-versions.json'));
  let prior=Infinity;
  for(const {version,commit,date} of rows){
    assert.match(version,/^v\d{3,}$/);
    assert.ok(!excluded.includes(version));
    assert.match(commit,/^[0-9a-f]{40}$/);
    assert.match(date,/^\d{4}-\d{2}-\d{2}$/);
    assert.ok(Number(version.slice(1))<prior);
    prior=Number(version.slice(1));
    const html=read('history/'+version+'.html');
    assert.equal(versionOf(html),version);
    assert.match(html,/Content-Security-Policy.*default-src 'none'/);
    assert.match(html,/MIT License/);
    assert.doesNotMatch(html,/navigator\.serviceWorker|goatcounter\.com|gc\.zgo\.at|<script[^>]+src=|\.\/versions\.js/);
    for(const m of html.matchAll(/(?:local|session)Storage\.(?:getItem|setItem|removeItem)\((.{0,90})/g))assert.ok(m[1].startsWith("'archive:typingTest:"+version+":' + "));
  }
  assert.deepEqual(readdirSync('history').sort(),['index.json',...rows.map(r=>r.version+'.html')].sort());
});
