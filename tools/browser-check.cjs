// Run with Playwright and a local copy. Never touch a real browser profile.
const {chromium}=require('playwright'), fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
let root;
const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'typing-test-'));
const standalone=fs.readFileSync('typingTest.html','utf8').replaceAll('\r\n','\n');
const version=standalone.match(/const APP_VERSION = '(v\d+)'/)[1];
const names=JSON.parse(fs.readFileSync('tools/directory-names.json'));
const errors=[];
async function page(ctx){
  const p=await ctx.newPage();
  p.setDefaultTimeout(6000);
  p.on('pageerror',e=>{errors.push(e.message);console.log('ERROR',e.stack?.slice(0,360))});
  return p;
}
async function save(p,act,blank=true){
  const [dl]=await Promise.all([p.waitForEvent('download'),act()]);
  const file=fs.readFileSync(await dl.path(),'utf8').replaceAll('\r\n','\n');
  if(blank)assert(file===standalone,'wrong artifact: '+file.length+' '+dl.suggestedFilename());
  return file;
}
async function testInput(p,script){
  await p.selectOption('#promptScript',script);
  const ref=await p.locator('#reference').innerText();
  assert(ref.length>300);
  const cn=script==='zh-CN';
  console.log(script,ref.slice(0,40));
  assert.match(ref,cn?/[们为们场这时长车会计备门应么问题习发]/:/[與學將場車時備會長題發問]/);
  assert.match(await p.locator('#freqProfile option').first().textContent(),cn?/jieba/:/小麥注音/);
  await p.click('#startBtn');
  assert(await p.isDisabled('#promptScript'));
  const t=p.locator('#typing');
  await t.focus();
  await t.dispatchEvent('compositionstart',{data:'ㄓ'});
  await t.evaluate(el=>{el.value='ㄓ';el.dispatchEvent(new InputEvent('input',{bubbles:true,isComposing:true}))});
  assert.equal(await p.innerText('#inputCount'),(await p.locator('html').getAttribute('lang')==='zh-CN'?'已输入 0 字':'已輸入 0 字'));
  await t.evaluate((el,x)=>{el.value=x;el.dispatchEvent(new CompositionEvent('compositionend',{data:x,bubbles:true}))},ref.slice(0,4));
  await t.focus(); await p.keyboard.insertText('錯');
  await p.keyboard.press('Backspace');
  await p.keyboard.insertText(ref[4]);
  await p.waitForFunction(()=>document.getElementById('inputCount').textContent.includes('5'),null,{timeout:3000});
  if(!p.url().startsWith('file:')){
    await save(p,()=>p.keyboard.press('Control+s'));
    assert.equal(await p.inputValue('#typing'),ref.slice(0,5));
  }
  await p.click('#fsFinishBtn');
  assert.equal(await p.innerText('#accuracy'),'100.0%');
  assert.equal(await p.inputValue('#typing'),ref.slice(0,5));
}
async function custom(p){
  await p.click('#modeCustomBtn');
  await p.click('#addBtn');
  await p.fill('#articleName','私用MARK_578');
  await p.fill('#articleText','練習學習與測驗。測試私人文章。');
  await p.click('#editorForm button[type=submit]');
  for(const [script,ref,wrong] of [['zh-CN','练习学习与测验','練'],['zh-TW','練習學習與測驗','练']]){
    await p.selectOption('#promptScript',script);
    assert((await p.innerText('#reference')).startsWith(ref));
    await p.click('#startBtn');
    await p.focus('#typing');
    await p.keyboard.insertText(wrong+ref.slice(1));
    await p.click('#fsFinishBtn');
    assert.equal(await p.innerText('#accuracy'),'85.7%');
  }
  await p.click('#startBtn');
  await p.focus('#typing');
  await p.keyboard.insertText('练習學習與測驗');
  await p.keyboard.press('Control+a');
  await p.keyboard.insertText('練習學習與測驗');
  await p.click('#fsFinishBtn');
  assert.equal(await p.innerText('#accuracy'),'100.0%');
  await p.click('#editBtn');
  assert.equal(await p.inputValue('#articleText'),'練習學習與測驗。測試私人文章。');
  await p.click('#cancelEditor');
  if(!await p.isVisible('#exportBtn'))await p.click('#customPanel .adv-options summary');
  const exp=await save(p,()=>p.click('#exportBtn'),false);
  assert(exp.includes('私用MARK_578')&&exp.includes('練習學習與測驗'));
  return exp;
}
// Sample real glyph positions after layout, independently of the scroll calculation.
async function expectRow(p,row){
  await p.waitForFunction(n=>{
    const t=document.querySelector('#typing'),m=document.querySelector('#inputMirror');
    const s=document.querySelector('#reference'),r=s.querySelector('.target-current');
    const a=m.querySelector('#mirrorCaret');
    if(!a||!r||Math.abs(m.scrollTop-t.scrollTop)>1)return false;
    return [[t,a],[s,r]].every(([box,mark])=>{
      const rect=mark.getBoundingClientRect(),bounds=box.getBoundingClientRect();
      const css=getComputedStyle(box),line=parseFloat(css.lineHeight);
      const top=bounds.top+box.clientTop+parseFloat(css.paddingTop);
      return Math.abs((rect.top+rect.bottom)/2-(top+(n-.5)*line))<line*.25
        &&rect.top>=bounds.top&&rect.bottom<=bounds.bottom;
    });
  },row);
}
async function checkLayout(p,stacked,racing=false){
  // Wait through the resize observer, mirror layout and caret positioning.
  await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(()=>done())))));
  const result=await p.evaluate(({stacked,racing})=>{
    const $=s=>document.querySelector(s),bounds=s=>$(s).getBoundingClientRect();
    const bad=[],width=innerWidth,height=Math.min(innerHeight,visualViewport.height);
    if(scrollY||scrollX||document.documentElement.scrollHeight>innerHeight+1||document.documentElement.scrollWidth>width+1)bad.push('page scroll');
    const selectors=['.live-bar','.live-label','.live-value','.live-state','.live-progress','#reference','#typing','#inputMirror','#testFooter',
      '#tfProgress','#tfTitle','#testFooter button','#testFooter label','#testFooter input'];
    if(racing)selectors.push('#mpRaceTrack','#mpRaceLanes','#mpTrackLeaveBtn');
    for(const el of document.querySelectorAll(selectors.join(','))){
      const r=el.getBoundingClientRect(),id=el.id||el.className;
      if(racing&&id==='fsResetBtn'){if(r.width)bad.push('reset visible in race');continue}
      if(!r.width||!r.height||r.left<-.5||r.top<-.5||r.right>width+.5||r.bottom>height+.5)bad.push(id+' clipped');
      if(el.matches('label,button,#tfProgress,#testFooter,.live-bar')&&el.scrollWidth>el.clientWidth+1)bad.push(id+' overflow');
      if(el.matches('button,label')&&!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))bad.push(id+' covered');
    }
    const t=bounds('#typing'),s=bounds('#reference'),mirror=bounds('#inputMirror'),foot=bounds('#testFooter');
    if(t.bottom>foot.top+.5||s.top<bounds(racing?'#mpRaceTrack':'.live-bar').bottom-.5)bad.push('overlap');
    if(stacked?s.bottom>t.top+.5:s.right>t.left+.5)bad.push('pane orientation');
    if(Math.abs(t.width-s.width)>1||Math.abs(t.height-mirror.height)>1||Math.abs(t.height-bounds('.typing-stack').height)>1)bad.push('text geometry');
    if(Math.abs($('#typing').scrollTop-$('#inputMirror').scrollTop)>1)bad.push('mirror');
    return {width,height,bad};
  },{stacked,racing});
  assert.deepEqual(result.bad,[],JSON.stringify(result));
}
async function followChecks(b){
  const ctx=await b.newContext({locale:'zh-TW',serviceWorkers:'block',viewport:{width:1100,height:800}});
  const p=await page(ctx);
  await p.goto(root);
  await p.click('#startBtn');
  const t=p.locator('#typing');
  await t.focus();
  const text=await p.innerText('#reference');
  const starts=await p.locator('#reference').evaluate(s=>{
    const rows=[];let last;
    [...s.children].forEach((el,i)=>{
      const y=el.getBoundingClientRect().top;
      if(last==null||y-last>20){rows.push(i);last=y}
    });
    return rows;
  });
  assert(starts.length>=9);
  let pos=0;
  for(let i=0;i<8;i++){
    const end=starts[i]+2;
    await p.keyboard.insertText(text.slice(pos,end));pos=end;
    await expectRow(p,Math.min(i+1,3));
    assert.equal(await t.evaluate(el=>el.scrollTop),Math.max(i-2,0)*40);
  }
  // Compose across a wrap. The unfinished text must not be scored or moved.
  // Compose at a normal Han-to-Han break. A closing punctuation mark can
  // pull the previous glyph onto the next line when the reference wraps.
  const wrap=starts.slice(8).find(n=>/^\p{Script=Han}{4}$/u.test(text.slice(n-2,n+2)));
  assert(wrap);
  const before=wrap-1;
  await p.keyboard.insertText(text.slice(pos,before));
  await p.waitForFunction(n=>document.querySelectorAll('#reference span')[n]?.classList.contains('target-current'),before);
  const ime=await ctx.newCDPSession(p);
  await ime.send('Input.imeSetComposition',{text:'ㄓㄨㄥ',selectionStart:3,selectionEnd:3});
  await expectRow(p,3);
  assert((await t.inputValue()).endsWith('ㄓㄨㄥ'));
  assert.equal(await p.innerText('#inputCount'),'已輸入 '+before+' 字');
  pos=before+3;
  await ime.send('Input.insertText',{text:text.slice(before,pos)});
  await ime.detach();
  await expectRow(p,3);
  assert.equal(await t.inputValue(),text.slice(0,pos));
  // Return to an earlier line and correct across a soft wrap.
  await t.evaluate((el,i)=>el.setSelectionRange(i,i),starts[4]+1);
  await expectRow(p,3);
  const old=await t.evaluate(el=>el.scrollTop);
  await p.keyboard.press('Backspace');await p.keyboard.press('Backspace');
  await expectRow(p,3);
  assert.equal(await t.evaluate(el=>el.scrollTop),old-40);
  await p.keyboard.insertText(text.slice(starts[4]-1,starts[4]+1));
  await expectRow(p,3);
  assert.equal(await t.inputValue(),text.slice(0,pos));
  await p.keyboard.press('Control+End');
  await expectRow(p,3);
  await p.click('#fsFontIncBtn');
  await expectRow(p,3);
  await p.click('#fsFontDecBtn');
  await expectRow(p,3);
  await p.locator('#fsAutoFollow').uncheck();
  await p.waitForFunction(()=>!document.querySelector('#typing').parentElement.style.getPropertyValue('--follow-bottom'));
  await p.locator('#reference').evaluate(el=>el.scrollTop=0);
  await t.focus();await p.keyboard.insertText(text.slice(pos,pos+2));
  await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  assert.equal(await p.locator('#reference').evaluate(el=>el.scrollTop),0);
  await p.locator('#fsAutoFollow').check();
  await expectRow(p,3);
  for(const [width,height,rows,stacked] of [
    [1366,768,3,false],[800,600,3,false],[690,500,3,false],[844,390,3,false],
    [390,844,3,true],[320,568,3,true],[390,380,3,true],[390,320,2,true],[390,280,1,true],
    [568,320,3,false],[360,800,3,true],[1100,800,3,false]
  ]){
    await p.setViewportSize({width,height});await checkLayout(p,stacked);await expectRow(p,rows);
  }
  await p.setViewportSize({width:390,height:844});
  await p.click('#fsThemeBtn');
  await p.locator('#fsIgnorePunc').check();
  assert(await p.isChecked('#ignorePunc'));
  assert(await t.evaluate(el=>el===document.activeElement));
  await p.locator('#fsAutoFollow').uncheck();
  // A soft keyboard can shrink the visual viewport without resizing the layout viewport.
  await p.evaluate(()=>{
    Object.defineProperty(visualViewport,'height',{configurable:true,value:340});
    visualViewport.dispatchEvent(new Event('resize'));
  });
  await checkLayout(p,true);
  await p.locator('#fsAutoFollow').check();
  await checkLayout(p,true);await expectRow(p,2);
  await p.evaluate(()=>{
    delete visualViewport.height;
    visualViewport.dispatchEvent(new Event('resize'));
    if(document.fullscreenElement)return document.exitFullscreen();
  });
  assert(await p.locator('body.test-mode').count());
  await checkLayout(p,true);await expectRow(p,3);
  assert.equal(await t.inputValue(),text.slice(0,pos+2).replace(/\p{P}/gu,''));
  await p.click('#fsFinishBtn');
  assert.equal(await p.innerText('#accuracy'),'100.0%');
  await ctx.close();
  console.log('third line, correction, font, switch, resize and short panes OK');
}
async function brokerOutage(b){
  const ctx=await b.newContext({locale:'zh-TW',serviceWorkers:'block'});
  const attempts=[];
  await ctx.routeWebSocket('**/*',ws=>{
    attempts.push(ws.url());
    return ws.close();
  });
  const host=await page(ctx),peer=await page(ctx);
  for(const p of [host,peer]){
    await p.goto(root);
    await p.click('#mpOpenBtn');
  }
  await host.click('#mpCreateBtn');
  await peer.fill('#mpRoomInput',await host.innerText('#mpLobbyCode'));
  await peer.click('#mpJoinBtn');
  await host.waitForFunction(()=>document.querySelector('#mpPlayerCount').textContent.startsWith('2'));
  for(const p of [host,peer])await p.locator('#mpStatusMsg').filter({hasText:'本機分頁同步'}).waitFor();
  assert.deepEqual(attempts,Array(2).fill('wss://broker.emqx.io:8084/mqtt'));
  await host.click('#mpStartRaceBtn');
  await host.waitForFunction(()=>!document.querySelector('#typing').disabled);
  await host.focus('#typing');
  await host.keyboard.insertText((await host.innerText('#reference')).slice(0,135));
  await expectRow(host,3);
  await checkLayout(host,false,true);
  await host.setViewportSize({width:390,height:844});
  await checkLayout(host,true,true);await expectRow(host,3);
  await host.setViewportSize({width:844,height:390});
  await checkLayout(host,false,true);await expectRow(host,3);
  await ctx.close();
  console.log('EMQX only, outage and two local players OK');
}
async function setLang(p,val){
  const open=await p.evaluate(()=>document.getElementById('appGuide').open);
  if(!open)await p.click('#appHelp');
  await p.selectOption('#langSelect',val);
  if(!open)await p.click('#closeGuide');
}
async function main(b){
  const ctx=await b.newContext({locale:'zh-TW',serviceWorkers:'block'});
  const p=await page(ctx);
  await p.goto(root);
  console.log(b.version(),await p.title(),await p.innerText('#appVersion'));
  assert.equal(await p.innerText('#appVersion'),version);
  const orig=await p.innerText('#reference');
  await setLang(p,'zh-CN');
  assert.equal(await p.innerText('#reference'),orig);
  assert.equal(await p.innerText('#startBtn'),'开始测验');
  await testInput(p,'zh-CN');
  await p.reload();
  assert.equal(await p.inputValue('#promptScript'),'zh-CN');
  assert.equal(await p.innerText('#startBtn'),'开始测验');
  assert.match(await p.innerText('#scriptHint'),/简体/);
  assert.match(await p.innerText('#reference'),/[们为们场这时长车会计备门应么问题习发]/);
  assert.match(await p.locator('#freqProfile option').first().textContent(),/jieba/);
  await setLang(p,'zh-TW');
  await testInput(p,'zh-TW');
  const exp=await custom(p);
  await save(p,()=>p.keyboard.press('Control+s'));
  await save(p,()=>p.keyboard.press('Meta+s'));
  await p.click('#appHelp');
  const file=await save(p,()=>p.click('#download'));
  console.log('online shortcuts, Help, private export and strict scoring OK');
  await p.click('#closeGuide');
  for(const [code,name] of Object.entries(names)){
    await p.goto(root+'?lang='+code);
    assert.equal(await p.title(),name);
    assert.equal(await p.locator('meta[name="apple-mobile-web-app-title"]').getAttribute('content'),name);
    assert.equal(await p.locator('#installManifest').getAttribute('href'),code==='en'?'./manifest.webmanifest':'./manifest-'+code+'.webmanifest');
    assert.equal(await p.locator('html').getAttribute('lang'),code==='zh-CN'?'zh-CN':'zh-TW');
  }
  for(const [language,expected] of [['zh-Hans-HK','zh-CN'],['zh-Hant-CN','zh-TW'],['zh-SG','zh-CN'],['zh-MO','zh-TW'],['bad!','zh-TW']]){
    await p.goto(root+'?lang='+language);
    assert.equal(await p.title(),names[expected]);
  }
  await p.goto(root+'?lang=zh-CN&test=private');
  await p.click('#appHelp');
  await p.click('#versions summary');
  const rows=p.locator('#pastVersions li');
  await rows.first().waitFor();
  assert.equal(await rows.count(),3);
  assert.equal(await p.innerText('#versions summary'),'历史版本');
  await p.click('#allVersions');
  assert((await rows.count())>3);
  const first=rows.first().locator('a').first();
  assert.match(await first.getAttribute('href'),/\?lang=zh-CN$/);
  const [old]=await Promise.all([p.waitForEvent('popup'),first.click()]);
  await old.waitForLoadState();
  assert.equal(await old.locator('#docSelect option').count(),0);
  const past=await save(p,()=>rows.first().locator('a').last().click(),false);
  assert(past.includes('MIT License')&&!past.includes('私用MARK_578'));
  await old.close();
  await p.goto(root);
  assert.equal(await p.title(),names['zh-TW']);
  await p.addInitScript(()=>Object.defineProperty(navigator,'languages',{value:['pl-PL','zh-CN']}));
  await p.reload();
  await setLang(p,'auto');
  assert.equal(await p.title(),names.en);
  await p.reload();
  assert.equal(await p.title(),names.en);
  await p.goto(root+'?lang=zh-CN&keep=1');
  await setLang(p,'auto');
  assert.equal(await p.title(),names.en);
  assert(p.url().endsWith('?keep=1'));
  console.log('18 names, preference, auto, history and isolation OK');
  await ctx.close();

  const blank=path.join(tmp,'blank.html');
  fs.writeFileSync(blank,file);
  const c=await b.newContext({offline:true,locale:'zh-CN'});
  const requests=[];
  c.on('request',r=>{if(/^https?:/.test(r.url()))requests.push(r.url())});
  const f=await page(c);
  await f.goto(pathToFileURL(blank).href);
  await f.reload();
  assert.equal(await f.innerText('#startBtn'),'开始测验');
  assert.equal(await f.locator('#docSelect option').count(),0);
  await testInput(f,'zh-CN');
  await f.click('#startBtn');await f.focus('#typing');
  await f.keyboard.insertText((await f.innerText('#reference')).slice(0,135));
  await expectRow(f,3);
  await f.setViewportSize({width:360,height:760});
  await checkLayout(f,true);await expectRow(f,3);
  await f.setViewportSize({width:1280,height:720});
  await f.click('#fsFinishBtn');
  await setLang(f,'zh-TW');
  await testInput(f,'zh-TW');
  await custom(f);
  await f.click('#appHelp');
  assert.match(await f.innerText('#updateStatus'),/固定/);
  const localFile=await save(f,()=>f.click('#download'),false);
  assert(!localFile.includes('私用MARK_578'));
  await f.click('#closeGuide');
  const articles=path.join(tmp,'articles.html');
  fs.writeFileSync(articles,exp);
  await f.goto(pathToFileURL(articles).href);
  await f.click('#modeCustomBtn');
  assert.match(await f.innerText('#docSelect'),/私用MARK_578/);
  const clean=await save(f,()=>f.keyboard.press('Control+s'),false);
  assert(!clean.includes('私用MARK_578'));
  fs.writeFileSync(blank,clean);
  await f.goto(pathToFileURL(blank).href);
  assert.equal(await f.innerText('#appVersion'),version);
  const peer=await page(c);
  await peer.goto(pathToFileURL(blank).href);
  await f.click('#mpOpenBtn');
  await f.click('#mpCreateBtn');
  await peer.click('#mpOpenBtn');
  await peer.fill('#mpRoomInput',await f.innerText('#mpLobbyCode'));
  await peer.click('#mpJoinBtn');
  await f.waitForFunction(()=>document.querySelector('#mpPlayerCount').textContent.startsWith('2'),null,{timeout:4000});
  await peer.close();
  assert.deepEqual(requests,[]);
  console.log('offline cold open, reload, both scripts, export reopen, resave, zero HTTP OK');
  await c.close();
  assert.deepEqual(errors,[]);
}
const http=require('node:http');
let release=version;
const server=http.createServer((req,res)=>{
  let file=new URL(req.url,'http://localhost').pathname.slice(1)||'index.html';
  if(!/^(?:index\.html|typingTest\.html|sw\.js|versions\.js|simplified\.js|opencc\.js|manifest[\w-]*\.webmanifest|history\/(?:index\.json|v\d+\.html))$/.test(file)||!fs.existsSync(file)){res.writeHead(404);res.end();return}
  res.setHeader('Content-Type',file.endsWith('.js')?'text/javascript':file.endsWith('.webmanifest')?'application/manifest+json':'text/html;charset=utf-8');
  res.setHeader('Cache-Control','no-store');
  res.end(fs.readFileSync(file,'utf8').replace("const APP_VERSION = '"+version+"';","const APP_VERSION = '"+release+"';"));
});
async function modes(b){

 const url='http://127.0.0.1:'+server.address().port+'/';
 const ctx=await b.newContext({locale:'zh-TW'});
 let p=await page(ctx);
 await p.addInitScript(()=>Object.defineProperty(navigator,'standalone',{value:true}));
 await p.goto(url);
 await p.waitForSelector('#appVersion',{state:'attached'});
 await p.waitForFunction(async()=> (await caches.keys()).some(k=>k.endsWith('manual'))&&!!await caches.match('./typingTest.html'));
 await p.click('#appHelp');
 await p.waitForSelector('#update');
 assert.match(await p.innerText('#updateStatus'),/只在/);
 await p.click('#update');
 await p.waitForFunction(()=>document.querySelector('#updateResult').textContent.includes('最新'));
 await save(p,()=>p.click('#download'));

 const other=await page(ctx);
 release='v099';
 await other.goto(url+'?lang=zh-CN');
 await other.waitForFunction(()=>document.querySelector('#appVersion')?.textContent==='v099');
 await other.click('#appHelp');
 assert(!await other.isVisible('#update'));
 assert.match(await other.innerText('#updateStatus'),/自动/);
 assert((await save(other,()=>other.click('#download'),false)).includes("const APP_VERSION = 'v099';"));
 await p.reload();
 await p.waitForSelector('#appVersion',{state:'attached'});
 await p.click('#appHelp');
 await save(p,()=>p.click('#download'));
 await p.click('#update');
 await p.waitForFunction(()=>document.querySelector('#updateResult').textContent.includes('下次'));
 await save(p,()=>p.click('#download'));
 await ctx.setOffline(true);
 await p.reload();
 await p.waitForFunction(()=>document.querySelector('#appVersion')?.textContent==='v099');
 await p.click('#appHelp');
 assert((await save(p,()=>p.click('#download'),false)).includes("const APP_VERSION = 'v099';"));
 await p.click('#closeGuide');
 await p.selectOption('#promptScript','zh-CN');
 assert.match(await p.innerText('#reference'),/[们为们场这时长车会计备门应么问题习发]/);
 await ctx.close();
 console.log('installed manual, browser auto, separate downloads, offline after upgrade OK');
 const n=await b.newContext({locale:'zh-CN'});
 await n.addInitScript(()=>{delete Navigator.prototype.serviceWorker;Object.defineProperty(navigator,'standalone',{value:true})});
 const t=await page(n);
 await t.goto(url);

 for(const [width,height] of [[1366,768],[800,900],[390,844],[844,390],[768,1024],[1024,768],[360,800],[800,360],[800,1280],[1280,800]]){
   await t.setViewportSize({width,height});
   await t.click('#appHelp');
   assert(!await t.isVisible('#update'));
   assert.match(await t.innerText('#updateStatus'),/自动/);
   assert(await t.evaluate(()=>{const d=document.getElementById('appGuide');return d.scrollWidth<=d.clientWidth && d.querySelector('#updateGroup').nextElementSibling.id==='saveGroup'}));
   await t.click('#closeGuide');
   assert(await t.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'width '+width);
 }
 console.log('no SW, grouped guidance and viewport checks OK');
 await n.close();
 assert.deepEqual(errors,[]);
}

(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
   await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
   root='http://127.0.0.1:'+server.address().port+'/';
   await followChecks(b);
   await brokerOutage(b);
   await main(b);
   await modes(b);
 }finally{
   server.close();
   await b.close();
 }
})().catch(e=>{console.error(e);process.exitCode=1});
