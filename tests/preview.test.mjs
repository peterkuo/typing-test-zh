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

function banks(){
  return runInNewContext(read('simplified.js')+'\n;[twPractice,cnPractice]');
}

test('independent dictionary counts and three sampling modes',()=>{
  const [tw,cn]=banks();
  // Snapshots verified against the source hashes in docs/RIGHTS.md.
  for(const [bank,digest] of [
    [tw,'856b4f7b8c6d0b6e5a53ec74d2cc27aac175666ffdf7ed1d04c7270c259334ba'],
    [cn,'0b346198160bb326bb1c19037c3b72fcc261fe0a0a8c5a71e085b1a9ec7591d1']
  ]){
    assert.equal(createHash('sha256').update(JSON.stringify(bank.frequency)).digest('hex'),digest);
    assert(Object.values(bank.frequency).every(n=>Number.isInteger(n)&&n>0));
    assert(bank.terms.every(w=>bank.frequency[w]));
    assert.equal(new Set(bank.terms).size,bank.terms.length);
    assert.equal(bank.topics.length,45);
    assert.equal(new Set(bank.topics.map(t=>t.name)).size,45);
    for(const t of bank.topics){
      assert.equal(t.beats.length,5);
      for(const pool of [t.verbs,t.objects]){
        assert.equal(new Set(pool).size,pool.length);
        assert(pool.every(w=>/^\p{Script=Han}+$/u.test(w)));
      }
      for(const v of t.verbs)for(const o of t.objects){
        assert(!o.startsWith(v),v+o);
        assert.doesNotMatch(v+o,/(.{2})\1|加熱清爽的沙拉|推動偏鄉教育差距/u);
      }
    }
  }
  assert.equal(tw.frequency['捷運'],826);
  assert.equal(tw.frequency['公車'],514);
  assert.equal(cn.frequency['地铁'],1127);
  assert.equal(cn.frequency['公交车'],150);
  const pick=(profile,n,seen=[])=>cn.choose(['地铁','公交车'],profile,new Set(seen),()=>n);
  assert.equal(pick('zipf',.8),'地铁');
  assert.equal(pick('balanced',.8),'公交车');
  assert.equal(pick('balanced',.6),'地铁');
  assert.equal(pick('uniform',.6),'公交车');
  assert.equal(pick('zipf',0,['地铁']),'公交车');
});

test('100k sentences per script, including all topic filters and sampling profiles',()=>{
  for(const [i,b] of banks().entries()){
    let seed=20261221,articles=0,n=0,total=0;
    const random=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    const characters=new Set(),actions=new Set(),scenes=new Set(),sizes=[0,0,0,0,0];
    const topics=new Map(b.topics.map(t=>[t.name,t]));
    const combos=new Set(b.topics.flatMap(t=>t.verbs.flatMap(v=>t.objects.map(o=>v+o))));
    while(n<100000){
      const tier=['all','work','life','growth','society','humanities'][articles%6];
      const profile=['zipf','balanced','uniform'][Math.floor(articles/6)%3];
      const doc=b.generate({tier,profile,length:2000},null,random);
      articles++;
      assert(doc.text.replace(/\p{P}/gu,'').length>=2000);
      assert.equal(doc.domainCount,new Set(doc.paragraphs.map(p=>p.topic)).size);
      assert.doesNotMatch(doc.text,i?/[學習門發號漢車還國爭與裡們個來電氣這說備準]|捷運|滑鼠|檔案/:/地铁|鼠标|公交车|软件|电脑|学校|学习|这|说|们|听|发/);
      const lines=doc.paragraphs.flatMap(p=>p.lines);
      assert.equal(doc.sentenceCount,lines.length);
      assert.equal(new Set(lines).size,lines.length);
      assert.equal(doc.text,lines.join(''));
      let last;
      for(const p of doc.paragraphs){
        assert.notEqual(p.topic,last);
        last=p.topic;
        const t=topics.get(p.topic);
        assert(t&&(tier==='all'||tier===t.tier));
        assert(p.lines.length>=2&&p.lines.length<=4);
        assert(p.lines[0].includes(p.action)&&combos.has(p.action));
        assert.equal(Boolean(p.term),t.hasTerm);
        const scene=p.lines.join('');
        if(p.term)assert(scene.includes(p.term));
        sizes[p.lines.length]++;
        actions.add(p.action);
        scenes.add(scene);
        total++;
      }
      n+=lines.length;
      assert.doesNotMatch(doc.text.replace(/聊著聊著|聽著聽著|聊着聊着|听着听着|可可粉/g,'※'),
        /undefined|NaN|[%\[\]@\/\s]|([^\p{P}]{2,3})\1|([了就的再想要把才可為得着著和能還还到也有是他我會会])\2|若能能|也會應該|預訂餐廳訂位|[。，]{2}/u);
      for(const c of doc.text)if(/\p{Script=Han}/u.test(c))characters.add(c);
    }
    console.log(i?'CN':'TW',{n,characters:characters.size,possible:combos.size,actions:actions.size,sizes:sizes.slice(2),total,unique:scenes.size});
    assert(characters.size>=3500&&actions.size>=10000);
    assert(sizes.slice(2).every(k=>k>9000));
    assert(scenes.size/total>.98);
    for(const length of [400,600,800,1000,1500,2000]){
      const weak=new Set('我家大天');
      const doc=b.generate({tier:'all',profile:'uniform',length},weak,random);
      assert(doc.text.replace(/\p{P}/gu,'').length>=length);
      assert(doc.paragraphs[0].hits>0);
      for(const p of doc.paragraphs){
        assert(p.lines.length>=2&&p.lines.length<=4);
        assert.equal(p.hits,new Set([...p.lines.join('')].filter(c=>weak.has(c))).size);
      }
    }
  }
});
