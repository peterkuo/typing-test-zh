// Browser worker checks must never change the user's installed app release.
const prefix = 'webapp:' + self.registration.scope + ':';
const installed = prefix + 'manual';
const files = [
  './', './index.html', './versions.js', './opencc.js', './simplified.js', './typingTest.html', './manifest.webmanifest',
  './manifest-zh-TW.webmanifest', './manifest-zh-CN.webmanifest', './manifest-ja.webmanifest',
  './manifest-ko.webmanifest', './manifest-es.webmanifest', './manifest-pt.webmanifest',
  './manifest-fr.webmanifest', './manifest-de.webmanifest', './manifest-it.webmanifest',
  './manifest-ru.webmanifest', './manifest-tr.webmanifest', './manifest-ar.webmanifest',
  './manifest-hi.webmanifest', './manifest-bn.webmanifest', './manifest-id.webmanifest',
  './manifest-vi.webmanifest', './manifest-th.webmanifest',
];

async function versionOf(response) {
  if (!response?.ok) throw Error('Missing version');
  const match = /\bAPP_VERSION\s*=\s*'v(\d+)'/.exec(await response.text());
  if (!match) throw Error('Invalid version');
  return Number(match[1]);
}

// Cache.addAll replaces the batch atomically. A failed download leaves the old files intact.
function installFiles(cache) {
  return cache.addAll(files.map(url => new Request(url, {cache:'reload'})));
}

// Retain the previous manual cache on migration. An update of this worker alone
// never updates an installed app, even in a browser that shares site storage.
const browser = prefix + 'browser';
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
// The previous worker can install a new page using its shorter asset list.
// Complete only the missing Help script, without advancing either release.
async function completeHistoryMenu(name) {
  try {
    const cache = await caches.open(name);
    const menu = await cache.match('./versions.js');
    const page = await cache.match('./index.html');
    if (!page) return;
    const html=await page.text();
    if (!menu && html.includes('src="./versions.js"')) await cache.add(new Request('./versions.js',{cache:'reload'}));
    if (!html.includes('src="./opencc.js"')) return;
    const missing=[];
    for (const file of ['./opencc.js','./simplified.js','./typingTest.html']){
      if (!await cache.match(file)) missing.push(file);
    }
    if (!missing.length) return;
    const offline=await fetch('./typingTest.html',{cache:'no-store'});
    if (await versionOf(offline.clone()) !== await versionOf(await cache.match('./index.html'))) return;
    await cache.addAll(missing.map(file=>new Request(file,{cache:'reload'})));
  } catch { /* Offline. Keep the existing release and retry on launch. */ }
}
self.addEventListener('activate', event => event.waitUntil((async () => {
  const keys = await caches.keys();
  for (const key of [browser, installed]) {
    if (keys.includes(key)) await completeHistoryMenu(key);
  }
  await self.clients.claim();
})()));

const pending = new Map();
function refresh(name, check) {
  if (pending.has(name)) return pending.get(name);
  const task = (async () => {
    const cache = await caches.open(name);
    const saved = await cache.match('./index.html');
    if (saved) {
      const current = await versionOf(saved);
      await completeHistoryMenu(name);
      if (!check) return current;
      const latest = await versionOf(await fetch('./index.html', {cache:'no-store'}));
      if (latest <= current) return current;
    }
    // Cache.addAll commits a complete batch or leaves the old cache untouched.
    await installFiles(cache);
    return versionOf(await cache.match('./index.html'));
  })();
  pending.set(name,task);
  return task.finally(() => pending.delete(name));
}

self.addEventListener('message', event => {
  const port = event.ports[0];
  if (event.data === 'check-and-update' && port) {
    event.waitUntil(refresh(installed,true).then(n=>port.postMessage(n),()=>port.postMessage(null)));
  } else if (event.data === 'prime-browser' || event.data === 'prime-installed') {
    const name = event.data === 'prime-browser' ? browser : installed;
    event.waitUntil(refresh(name,false).catch(()=>{}));
  }
});

const htmlHeaders = {'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'};
// Navigation requests don't report display-mode. Ask the window before choosing
// a cache, including on first use of this worker over a legacy cached app.
function launch() {
  return new Response('<!doctype html><meta charset="utf-8"><script>' +
    'const url=new URL(location.href);' +
    'const app=navigator.standalone||matchMedia("(display-mode: standalone), (display-mode: minimal-ui)").matches;' +
    'url.searchParams.set("__launch",app?"installed":"browser");location.replace(url.href);' +
    '</script>',{headers:htmlHeaders});
}

async function openPage(name) {
  let timer;
  try {
    await Promise.race([refresh(name,name===browser), new Promise(resolve => {
      timer = setTimeout(resolve,3500);
    })]);
  } catch { /* Offline or incomplete download. Keep the last complete copy. */ }
  finally { clearTimeout(timer); }
  let key = name;
  let page = await caches.match('./index.html',{cacheName:key});
  if (!page) {
    // A device can be offline during its first launch in the other mode.
    key = name===browser ? installed : browser;
    page = await caches.match('./index.html',{cacheName:key});
  }
  if (!page) return fetch('./index.html',{cache:'no-store'});

  // Mark subresources explicitly. A worker can be restarted mid-load and two
  // different releases may be open in neighboring windows.
  const tag = key===browser ? 'browser' : 'installed';
  const clean = '<script>{const launchURL=new URL(location.href);launchURL.searchParams.delete("__launch");' +
    'history.replaceState(history.state,"",launchURL.href);}</script>';
  const html = (await page.text()).replace('<head>','<head>'+clean)
    .replace(/(src|href)="(\.\/[^"?]+)"/g,'$1="$2?__assets='+tag+'"');
  return new Response(html,{headers:htmlHeaders});
}

self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method!=='GET' || !request.url.startsWith(self.registration.scope)) return;
  const url = new URL(request.url);
  const file = './'+url.pathname.slice(new URL(self.registration.scope).pathname.length);
  if (request.mode==='navigate' && (file==='./' || file==='./index.html')) {
    const mode = url.searchParams.get('__launch');
    event.respondWith(mode==='installed' ? openPage(installed) :
      mode==='browser' ? openPage(browser) : launch());
    return;
  }
  if (!files.includes(file)) return;
  event.respondWith((async () => {
    const name = url.searchParams.get('__assets')==='installed' ? installed : browser;
    const hit = await caches.match(file,{cacheName:name}) ||
      await caches.match(file,{cacheName:name===browser ? installed : browser});
    if (!hit) return fetch(request);
    if (!['script','style'].includes(request.destination)) return hit;
    const headers = new Headers(hit.headers);
    headers.set('Cache-Control','no-store');
    headers.delete('Content-Encoding');
    headers.delete('Content-Length');
    return new Response(hit.body,{headers});
  })());
});
