// Only archive the reviewed published commit, never a live editor or local profile.
import {execFileSync} from 'node:child_process';
import {existsSync,readFileSync,writeFileSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
const name='typingTest';
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:24*1024*1024}).replaceAll('\r\n','\n');
const read=f=>readFileSync(f,'utf8').replaceAll('\r\n','\n');
const index='history/index.json';
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;');
export function versionOf(html) {
  const m=html.match(/const APP_VERSION\s*=\s*'v(\d+)'/) ||
    (name==='bigTextBoard' && html.match(/placeholder="[^"]*\(v(\d+)\)"/));
  if (!m) throw Error('Missing published version');
  return 'v'+String(Number(m[1])).padStart(3,'0');
}

// Install a local save action on the hosted archive. The file itself needs no server.
function saveCopy(filename,labels) {
  if (!/^https?:$/.test(location.protocol)) return;
  const link=document.createElement('a');
  link.href=location.pathname;
  link.download=filename;
  const help=document.getElementById('appGuide')||document.getElementById('about-pane-guide');
  const render=()=>{
    const lang=document.documentElement.lang;
    link.textContent=labels[lang]||(/^zh/i.test(lang)?labels[/Hans|CN/i.test(lang)?'zh-CN':'zh-TW']:labels[lang.split('-')[0]]||labels.en);
  };
  render();
  new MutationObserver(render).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  link.style.cssText='display:inline-flex;align-items:center;min-height:44px;padding:0 10px;text-decoration:underline;color:inherit';
  if (help) help.prepend(link);
  else {
    link.style.cssText+=';position:fixed;right:6px;bottom:6px;z-index:30;background:#fff;color:#222;border-radius:10px';
    document.body.append(link);
  }
  document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.altKey||e.shiftKey||e.ctrlKey===e.metaKey||e.key.toLowerCase()!=='s')return;
    e.preventDefault();
    if(!e.repeat)link.click();
  },true);
}

export function fixedPage(source,license) {
  let html=source('index.html').replace('<script defer src="./versions.js"></script>','');
  const version=versionOf(html);
  // From v008 the release already includes its verified standalone file.
  if(html.includes('id="download"') && html.includes('./typingTest.html')){
    const single=source('typingTest.html');
    if(versionOf(single)!==version || !single.includes('id="standalone"'))throw Error('Check archive source');
    return single.replace(/\blocalStorage\.(getItem|setItem|removeItem)\(/g,(_,op)=>
      "localStorage."+op+"('archive:typingTest:"+version+":' + ")
      .replace("typeof BroadcastChannel==='function'","false")
      .replace("只支援同一瀏覽器的分頁對戰。請在另一個分頁開啟同一檔案並輸入房號。","歷史版本僅供單人練習。")
      .replace('id="mpOpenBtn"','id="mpOpenBtn" hidden');
  }
  // Bundle the source assets from this release, including KeyFlow's deferred scripts.
  const scripts=[];
  html=html.replace(/<script defer src="(js\/[\w.-]+\.js)"><\/script>/g,(_,path)=>{
    const body=source(path);
    if (/<\/script/i.test(body)) throw Error('Check '+path);
    scripts.push('<script>\n'+body+'\n</script>');
    return '';
  }).replace(/<link rel="stylesheet" href="styles\.css"\s*\/?>/g,()=>'<style>'+source('styles.css')+'</style>');
  html=html.replace(/<link\b[^>]*>/gi,'').replace(/<meta [^>]*(?:google-site-verification|property="og:|name="twitter:)[^>]*>/gi,'')
    .replace(/<script [^>]*(?:goatcounter|gc\.zgo\.at)[^>]*><\/script>/gi,'')
    .replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi,(block,attrs,body)=>{
      if (/goatcounter\.com|gc\.zgo\.at/i.test(body)) {
        if (name!=='typingStudio') {
          if (body.length>8500) throw Error('Review analytics removal');
          return '';
        }
        // Studio's analytics were at the end of its DOMContentLoaded listener.
        const start=body.includes('// Count public page visits only.') ? body.indexOf('// Count public page visits only.') :
          body.lastIndexOf("if (typeof location",body.indexOf('gc.dataset.goatcounter'));
        const end=body.indexOf('// Keep the current session');
        if(start<0||end<start)throw Error('Review Studio analytics');
        body=body.slice(0,start)+'\n});\n'+body.slice(end);
      }
      if(body.includes('navigator.serviceWorker')){
        const pos=body.indexOf("if (location.protocol === 'file:' || !('serviceWorker' in navigator)) return;");
        if(pos<0||!body.includes('Keep the current session'))throw Error('Review old updater');
        body=body.slice(0,pos).replace(/status\.textContent\s*=[^;]*;/,'status.textContent = t[8] || "";')+'\n})();\n';
      }
      return '<script'+attrs+'>'+body+'</script>';
    });
  if (name==='bigTextBoard') html=html.replace(/window\.SpeechRecognition\s*\|\|\s*window\.webkitSpeechRecognition/g,'null');
  const policy="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; base-uri 'none'; form-action 'none'";
  html=html.replace('<head>','<head>\n<meta name="robots" content="noindex"><meta http-equiv="Content-Security-Policy" content="'+policy+'">')
    .replace('</body>',()=>scripts.join('\n')+'\n</body>');
  // Offline snapshots have no multiplayer connection. Keep the training content intact.
  if(/goatcounter\.com|gc\.zgo\.at|navigator\.serviceWorker|<script[^>]+src=|\bfetch\s*\(|XMLHttpRequest|sendBeacon|indexedDB\.|document\.cookie|localStorage\.(?!setItem\(|getItem\(|removeItem\()|sessionStorage\./i.test(html))throw Error('Unexpected network or storage dependency');
  const key='archive:'+name+':'+version+':';
  html=html.replace(/\blocalStorage\.(getItem|setItem|removeItem)\(/g,(_,method)=>"localStorage."+method+"('"+key+"' + ");
  if(name==='typingStudio')license+='\n\n'+source('THIRD_PARTY_LICENSES.md');
  const save='\n<script>\n('+saveCopy.toString().replaceAll('\r\n','\n')+')('+JSON.stringify(name+'-'+version+'.html')+',{"en":"Download offline HTML","zh-TW":"下載離線版 HTML","zh-CN":"下载离线版 HTML","ja":"オフライン版 HTML を保存","ko":"오프라인 HTML 다운로드","es":"Descargar HTML sin conexión","pt":"Baixar HTML para uso offline","fr":"Télécharger le fichier HTML hors ligne","de":"HTML für die Offline-Nutzung laden","it":"Scarica HTML per l’uso offline","ru":"Скачать HTML для работы офлайн","tr":"Çevrimdışı HTML dosyasını indir","ar":"تنزيل ملف HTML للعمل دون اتصال","hi":"ऑफ़लाइन इस्तेमाल के लिए HTML डाउनलोड करें","bn":"অফলাইনে ব্যবহারের জন্য HTML ডাউনলোড করুন","id":"Unduh HTML untuk penggunaan offline","vi":"Tải tệp HTML dùng ngoại tuyến","th":"ดาวน์โหลด HTML สำหรับใช้ออฟไลน์"});\n</script>';
  return html.replace('</body>',()=>'\n<pre hidden>'+escape(license)+'</pre>'+save+'\n</body>').replace(/[ \t]+$/gm,'').trimEnd()+'\n';
}

export function archiveRelease(sha) {
  if(!/^[a-f0-9]{40}$/.test(sha))throw Error('Full published commit required');
  git('merge-base','--is-ancestor',sha,'origin/main');
  const source=f=>git('show',sha+':'+f);
  const version=versionOf(source('index.html'));
  if(JSON.parse(read('tools/blocked-versions.json')).includes(version))return [];
  const rows=JSON.parse(read(index)),file='history/'+version+'.html';
  const previous=rows.find(row=>row.version===version);
  const date=git('show','-s','--format=%cs',sha).trim();
  const license=git('ls-tree','--name-only',sha,'--','LICENSE').trim()?source('LICENSE'):read('LICENSE');
  if(!license.trim())throw Error('Check license');
  const html=fixedPage(source,license);
  if(previous){
    if(previous.commit!==sha||previous.date!==date||read(file)!==html)throw Error('Conflicting '+version);
    return [];
  }
  if(existsSync(file)&&read(file)!==html)throw Error('Existing '+file);
  rows.push({version,date,commit:sha});
  rows.sort((a,b)=>Number(b.version.slice(1))-Number(a.version.slice(1)));
  writeFileSync(file,html);
  writeFileSync(index,JSON.stringify(rows,null,2)+'\n');
  return [file,index];
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  for(const sha of process.argv.slice(2))archiveRelease(sha);
}
