import {test} from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {createHash} from 'node:crypto';
import {check,read} from '../tools/prepare-preview.mjs';
import {versionOf} from '../tools/history.mjs';

test('current downloads are generated from released source, not session data',()=>{
  check();
  const html=read('index.html'),single=read('typingTest.html');
  assert.match(html,/const MP_BROKERS=\['wss:\/\/broker\.emqx\.io:8084\/mqtt'\];/);
  assert.match(html,/<a id="download" href="\.\/typingTest.html" download=/);
  assert.match(html,/e\.ctrlKey===e\.metaKey .*e\.key\.toLowerCase\(\)!=='s'/);
  assert.equal(versionOf(single),versionOf(html));
  assert.equal(single,read('中打測速_防背題.html'));
  assert.match(single,/<script id="embeddedData" type="application\/json">\{"id":"typing-room-v2","docs":\[\]\}<\/script>/);
  assert(single.includes(read('LICENSE')));
  assert(single.includes(read('THIRD_PARTY_LICENSES.md').replaceAll('&','&amp;').replaceAll('<','&lt;')));
  assert.match(single,/worker-src blob:/);
  assert.doesNotMatch(single,/wss:\/\/|goatcounter|\.\/versions\.js|serviceWorker|\.\/opencc\.js|\.\/simplified\.js|<script[^>]+src=/i);
  for(const file of [html,single]){
    for(const m of file.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(m[1]);
  }
  for(const path of ['typingTest.html','simplified.js','opencc.js'])assert(read('sw.js').includes("'./"+path+"'"));
});

test('all 18 catalog names and manifests agree, title language stays separate from prompt script',()=>{
  const homeNames=JSON.parse(read('index.html').match(/const homeNames = (\{[^;]*\});/)[1]);
  assert.deepEqual(homeNames,JSON.parse(read('tools/directory-names.json')));
  assert.equal(Object.keys(homeNames).length,18);
  for(const [lang,name] of Object.entries(homeNames)){
    const manifest=JSON.parse(read('manifest'+(lang==='en'?'':'-'+lang)+'.webmanifest'));
    assert.equal(manifest.name,name);
    assert.equal(manifest.short_name,name);
    assert.equal(manifest.lang,lang);
    assert.equal(manifest.dir,lang==='ar'?'rtl':'ltr');
    assert(!/typingTest/i.test(name));
  }
});

test('simplified topics use their own verified jieba frequency rows and sampling profiles',()=>{
  const math=Object.create(Math);
  const {cnTopics,cnShared,cnFrequency,cnPick,simplifiedDoc}=runInNewContext(
    read('simplified.js')+'\n;({cnTopics,cnShared,cnFrequency,cnPick,simplifiedDoc})',{Math:math});
  const words=new Set([...cnShared.flat(),...cnTopics.flatMap(t=>[...t.subjects,...t.verbs,...t.objects])]);
  assert.equal(words.size,238);
  assert.equal(cnTopics.length,24);
  assert.deepEqual([...words].sort(),Object.keys(cnFrequency).sort());
  for(const word of words)assert(Number.isInteger(cnFrequency[word])&&cnFrequency[word]>0);
  assert.equal(createHash('sha256').update(JSON.stringify(cnFrequency)).digest('hex'),'f731261bb3af5e16aee52e79ba81a7cd5141e5a9fbe6eb8a26709fa07cac9a49');
  assert.equal(cnFrequency['地铁'],1127);
  assert.equal(cnFrequency['公交车'],150);
  math.random=()=>0.8;
  const pick=(profile,seen=[])=>cnPick(['地铁','公交车'],profile,new Set(seen));
  assert.equal(pick('zipf'),'地铁');
  assert.equal(pick('balanced'),'公交车');
  math.random=()=>0.6;
  assert.equal(pick('balanced'),'地铁');
  assert.equal(pick('uniform'),'公交车');
  assert.equal(pick('zipf',['地铁']),'公交车');
  math.random=Math.random;
  for(const tier of ['all','work','life','growth','society','humanities']){
    for(const profile of ['zipf','balanced','uniform']){
      const chars=s=>Array.from(s.replace(/\p{P}/gu,''));
      const {text,id,domainCount}=simplifiedDoc({tier,profile,length:2000},chars,s=>s);
      assert(id.startsWith('cn-'));
      assert(chars(text).length>=2000);
      assert.doesNotMatch(text,/undefined|NaN|[學習門發號漢車還國習爭與裡們個來電氣這說]/);
      const topics=cnTopics.filter(t=>tier==='all'||t.group===tier);
      assert.equal(domainCount,topics.length);
      for(const topic of topics)assert(topic.subjects.some(subject=>text.includes(subject)));
    }
  }
});
