import {readFileSync,writeFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {pathToFileURL} from 'node:url';
import {versionOf} from './history.mjs';

export const read=file=>readFileSync(file,'utf8').replaceAll('\r\n','\n');
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
const outputs=['typingTest.html','中打測速_防背題.html'];
function notices(html){
  const terms=read('LICENSE')+'\n'+read('THIRD_PARTY_LICENSES.md');
  return html.replace(/<pre data-verbatim>[\s\S]*?<\/pre>/,()=>'<pre data-verbatim>'+escape(terms)+'</pre>');
}

export function offline(page){
  // Keep only local features. Capture the static document before the app reads
  // storage or runs any UI code. Never clone a running session for a download.
  const policy="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; worker-src blob:; base-uri 'none'; form-action 'none'";
  const localSource=String.raw`async function getBlank(){return pristine}`;
  const fixed=page
    .replace('<head>','<head>\n<meta name="robots" content="noindex"><meta id="standalone" http-equiv="Content-Security-Policy" content="'+policy+'">')
    .replace(/<meta name="google-site-verification".*\n|<link id="appIcon".*\n|<link id="installManifest".*\n|<script defer src="\.\/versions\.js"><\/script>/g,'')
    .replace(/      const link = document.getElementById\('installManifest'\);[\s\S]*?link.setAttribute\('href', url\);/,'')
    .replace(/<script>\s*\/\/ Count public page visits only\.[\s\S]*?<\/script>/,'')
    .replace(/\/\/ ONLINE:source[\s\S]*?\/\/ END:source/,()=>localSource)
    .replace(/\/\/ ONLINE:update[\s\S]*?\/\/ END:update/,'')
    .replace(/  const installedMode=.*\n/,'')
    .replace(/    status.textContent=ui\(button.hidden.*\n/,"    status.textContent=ui('這份 HTML 版本固定。要取得新版，請在網站開啟新版後重新下載。');\n")
    .replace(/<button type="button" id="update".*<\/button>/,'')
    .replace(/<p id="downloadHint">.*<\/p>/,'<p id="downloadHint">另存此版本的空白工具，不含自訂文章及紀錄。也可按 Ctrl+S 或 ⌘S。</p>')
    .replace('href="./typingTest.html"','href="#"')
    .replace(/const MP_BROKERS=.*\n/,'')
    .replace(/function mpEncLen[\s\S]*?function mpConnectTransport/,'function mpConnectTransport')
    .replace(/  const tryBroker=[\s\S]*?  tryBroker\(mp\.brokerIdx\);/,"  mpSetStatus(ui(mp.bc?'限同一瀏覽器的分頁對戰，請分享房號。':'這個瀏覽器無法使用同機對戰。'));")
    .replace('mpMqttPublish(msg);','')
    .replace(/<button type="button" id="mpCopyLinkBtn".*<\/button>/,'')
    .replace(/\$\('mpCopyLinkBtn'\).onclick=[\s\S]*?\n\};/,'')
    .replace(/公開通道會傳送.*?私人資料。/,'只支援同一瀏覽器的分頁對戰。請在另一個分頁開啟同一檔案並輸入房號。')
    .replace('或直接開啟房主分享的邀請連結','請用同一瀏覽器的另一個分頁加入')
    .replace('同瀏覽器多開分頁或跨裝置皆可同步','只支援同一瀏覽器的分頁')
    .replace('多人對戰會透過公開即時通道同步','多人對戰限同一瀏覽器的分頁')
    .replace(/<\/script>\s*<script>\n\/\/ Download the pristine artifact/,'\n// Download the pristine artifact')
    .replace(/<script>([\s\S]*?)<\/script>/g,(_,body)=>'<script>\ndocument.addEventListener("DOMContentLoaded",()=>{\n'+body+'\n});\n</script>')
    .replace(/<script src="\.\/(opencc|simplified)\.js"><\/script>/g,(_,file)=>{
      const js=read(file+'.js');
      if(/<\/script/i.test(js))throw Error('Unescaped inline script');
      return '<script>\n'+js+'\n</script>';
    })
    .replace('</body>',()=>String.raw`<script>
const pristine='<!DOCTYPE html>\n'+document.documentElement.outerHTML.replace(
  /(<script id="embeddedData" type="application\/json">)[^<]*/, '$1{"id":"typing-room-v2","docs":[]}'
)+'\n';
</script></body>`)
    .replace(/[ \t]+$/gm,'');
  if(/goatcounter\.com|navigator\.serviceWorker|<script[^>]* src=|\bfetch\s*\(|new WebSocket|wss:|\.\/versions\.js|<link\b/i.test(fixed))throw Error('Network dependency in offline HTML');
  if(!fixed.includes('MIT License')||!fixed.includes('Apache License')||!fixed.includes('Copyright (c) 2013 Sun Junyi'))throw Error('Missing license');
  return fixed;
}

export function check(page=read('index.html')){
  if(notices(page)!==page)throw Error('Refresh license notices');
  const expected=offline(page);
  for(const file of outputs)if(read(file)!==expected)throw Error('Stale offline copy: '+file);
}

function prepare(){
  const git=(...args)=>execFileSync('git',args,{encoding:'utf8'}).trim();
  const published=git('show','origin/main:index.html');
  const prior=versionOf(published);
  const next='v'+String(Number(prior.slice(1))+1).padStart(3,'0');
  const current=read('index.html');
  const version=versionOf(current);
  if(![prior,next].includes(version))throw Error('Check origin/main before preview');
  if(version===prior && !git('status','--porcelain') && git('rev-parse','HEAD')===git('rev-parse','origin/main')){
    console.log('Unchanged '+prior);return;
  }
  const page=notices(current.replace("const APP_VERSION = '"+prior+"';","const APP_VERSION = '"+next+"';"));
  if(versionOf(page)!==next)throw Error('Check preview version');
  const single=offline(page);
  writeFileSync('index.html',page);
  for(const file of outputs)writeFileSync(file,single);
  check();
  console.log('Preview '+next+' and both offline files ready');
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  if(process.argv.includes('--check'))check();
  else prepare();
}
