'use strict';

// Only fetch the list on demand. Each archived HTML is independent of the app cache.
(() => {
  if(location.protocol==='file:')return;
  const RELEASE=document.getElementById('appVersion').textContent.trim();
  const messages={
  "en": {
    "pastTitle": "Version history",
    "pastCurrent": "Current version",
    "pastHint": "Open a fixed version in a new tab with separate settings, or download its HTML file. Your current app stays unchanged.",
    "openPast": "Open",
    "savePast": "Download",
    "pastAll": "Show all versions",
    "pastLoading": "Loading…",
    "pastEmpty": "No earlier versions available.",
    "pastUnavailable": "Connect to the internet and reopen version history to retry."
  },
  "zh-TW": {
    "pastTitle": "歷史版本",
    "pastCurrent": "目前版本",
    "pastHint": "開啟舊版會另開分頁，版本固定、設定分開保存，不影響目前版本。也可下載單檔 HTML。",
    "openPast": "開啟",
    "savePast": "下載",
    "pastAll": "顯示全部版本",
    "pastLoading": "載入中…",
    "pastEmpty": "目前沒有可用的舊版。",
    "pastUnavailable": "無法載入。請確認網路連線後重新展開歷史版本。"
  },
  "zh-CN": {
    "pastTitle": "历史版本",
    "pastCurrent": "当前版本",
    "pastHint": "旧版会在新标签页中打开，版本固定，设置单独保存，不影响当前版本。也可下载单个 HTML 文件。",
    "openPast": "打开",
    "savePast": "下载",
    "pastAll": "显示全部版本",
    "pastLoading": "正在加载…",
    "pastEmpty": "暂无可用的旧版。",
    "pastUnavailable": "加载失败。请联网后重新展开历史版本。"
  },
  "ja": {
    "pastTitle": "バージョン履歴",
    "pastCurrent": "現在のバージョン",
    "pastHint": "旧版は別のタブで開きます。自動更新はなく、設定は別に保存されます。現在の版には影響しません。HTML ファイルもダウンロードできます。",
    "openPast": "開く",
    "savePast": "ダウンロード",
    "pastAll": "すべてのバージョンを表示",
    "pastLoading": "読み込み中…",
    "pastEmpty": "利用できる旧版はありません。",
    "pastUnavailable": "接続を確認して履歴を開き直してください。"
  },
  "ko": {
    "pastTitle": "버전 기록",
    "pastCurrent": "현재 버전",
    "pastHint": "이전 버전은 새 탭에서 열리며 자동으로 업데이트되지 않습니다. 설정은 별도로 저장되며 현재 버전에는 영향을 주지 않습니다. HTML 파일도 받을 수 있습니다.",
    "openPast": "열기",
    "savePast": "다운로드",
    "pastAll": "모든 버전 표시",
    "pastLoading": "불러오는 중…",
    "pastEmpty": "사용 가능한 이전 버전이 없습니다.",
    "pastUnavailable": "인터넷 연결을 확인하고 버전 기록을 다시 여세요."
  },
  "es": {
    "pastTitle": "Historial de versiones",
    "pastCurrent": "Versión actual",
    "pastHint": "Abre una versión fija en otra pestaña con ajustes independientes o descarga el archivo HTML. La versión actual no cambia.",
    "openPast": "Abrir",
    "savePast": "Descargar",
    "pastAll": "Ver todas las versiones",
    "pastLoading": "Cargando…",
    "pastEmpty": "No hay versiones anteriores disponibles.",
    "pastUnavailable": "Comprueba la conexión y vuelve a abrir el historial."
  },
  "pt": {
    "pastTitle": "Histórico de versões",
    "pastCurrent": "Versão atual",
    "pastHint": "Abra uma versão fixa em outra aba com configurações separadas ou baixe o arquivo HTML. A versão atual não muda.",
    "openPast": "Abrir",
    "savePast": "Baixar",
    "pastAll": "Ver todas as versões",
    "pastLoading": "Carregando…",
    "pastEmpty": "Não há versões anteriores disponíveis.",
    "pastUnavailable": "Confira a conexão e abra o histórico novamente."
  },
  "fr": {
    "pastTitle": "Historique des versions",
    "pastCurrent": "Version actuelle",
    "pastHint": "Ouvrez une version fixe dans un nouvel onglet avec ses propres réglages ou téléchargez le fichier HTML. La version actuelle reste inchangée.",
    "openPast": "Ouvrir",
    "savePast": "Télécharger",
    "pastAll": "Voir toutes les versions",
    "pastLoading": "Chargement…",
    "pastEmpty": "Aucune version antérieure disponible.",
    "pastUnavailable": "Vérifiez votre connexion et rouvrez l’historique."
  },
  "de": {
    "pastTitle": "Versionsverlauf",
    "pastCurrent": "Aktuelle Version",
    "pastHint": "Öffne eine feste Version mit eigenen Einstellungen in einem neuen Tab oder lade die HTML-Datei herunter. Die aktuelle Version bleibt unverändert.",
    "openPast": "Öffnen",
    "savePast": "Herunterladen",
    "pastAll": "Alle Versionen anzeigen",
    "pastLoading": "Wird geladen…",
    "pastEmpty": "Keine älteren Versionen verfügbar.",
    "pastUnavailable": "Prüfe die Internetverbindung und öffne den Versionsverlauf erneut."
  },
  "it": {
    "pastTitle": "Cronologia versioni",
    "pastCurrent": "Versione attuale",
    "pastHint": "Apri una versione fissa in una nuova scheda con impostazioni separate o scarica il file HTML. La versione attuale non cambia.",
    "openPast": "Apri",
    "savePast": "Scarica",
    "pastAll": "Mostra tutte le versioni",
    "pastLoading": "Caricamento…",
    "pastEmpty": "Nessuna versione precedente disponibile.",
    "pastUnavailable": "Controlla la connessione e riapri la cronologia."
  },
  "ru": {
    "pastTitle": "История версий",
    "pastCurrent": "Текущая версия",
    "pastHint": "Откройте версию без автообновлений в новой вкладке с отдельными настройками или скачайте HTML-файл. Текущая версия не изменится.",
    "openPast": "Открыть",
    "savePast": "Скачать",
    "pastAll": "Все версии",
    "pastLoading": "Загрузка…",
    "pastEmpty": "Нет доступных предыдущих версий.",
    "pastUnavailable": "Проверьте подключение и снова откройте историю версий."
  },
  "tr": {
    "pastTitle": "Sürüm geçmişi",
    "pastCurrent": "Geçerli sürüm",
    "pastHint": "Ayarları ayrı tutulan sabit bir sürümü yeni sekmede açın veya HTML dosyasını indirin. Geçerli sürüm değişmez.",
    "openPast": "Aç",
    "savePast": "İndir",
    "pastAll": "Tüm sürümleri göster",
    "pastLoading": "Yükleniyor…",
    "pastEmpty": "Önceki sürüm yok.",
    "pastUnavailable": "Bağlantıyı kontrol edip sürüm geçmişini yeniden açın."
  },
  "ar": {
    "pastTitle": "سجل الإصدارات",
    "pastCurrent": "الإصدار الحالي",
    "pastHint": "افتح إصدارًا ثابتًا بإعدادات مستقلة في علامة تبويب جديدة أو نزّل ملف HTML. لن يتغير الإصدار الحالي.",
    "openPast": "فتح",
    "savePast": "تنزيل",
    "pastAll": "عرض كل الإصدارات",
    "pastLoading": "جارٍ التحميل…",
    "pastEmpty": "لا توجد إصدارات سابقة متاحة.",
    "pastUnavailable": "تحقق من الاتصال بالإنترنت وافتح سجل الإصدارات مجددًا."
  },
  "hi": {
    "pastTitle": "संस्करण इतिहास",
    "pastCurrent": "मौजूदा संस्करण",
    "pastHint": "अलग सेटिंग वाला पुराना संस्करण नए टैब में खोलें या HTML फ़ाइल डाउनलोड करें। यह अपने आप अपडेट नहीं होगा और मौजूदा संस्करण नहीं बदलेगा।",
    "openPast": "खोलें",
    "savePast": "डाउनलोड करें",
    "pastAll": "सभी संस्करण दिखाएँ",
    "pastLoading": "लोड हो रहा है…",
    "pastEmpty": "कोई पुराना संस्करण उपलब्ध नहीं है।",
    "pastUnavailable": "इंटरनेट कनेक्शन जाँचें और इतिहास फिर से खोलें।"
  },
  "bn": {
    "pastTitle": "সংস্করণের ইতিহাস",
    "pastCurrent": "বর্তমান সংস্করণ",
    "pastHint": "আলাদা সেটিংসসহ পুরোনো সংস্করণ নতুন ট্যাবে খুলুন বা HTML ফাইল ডাউনলোড করুন। এটি নিজে থেকে আপডেট হবে না এবং বর্তমান সংস্করণ বদলাবে না।",
    "openPast": "খুলুন",
    "savePast": "ডাউনলোড",
    "pastAll": "সব সংস্করণ দেখুন",
    "pastLoading": "লোড হচ্ছে…",
    "pastEmpty": "কোনো পুরোনো সংস্করণ নেই।",
    "pastUnavailable": "ইন্টারনেট সংযোগ দেখে আবার ইতিহাস খুলুন।"
  },
  "id": {
    "pastTitle": "Riwayat versi",
    "pastCurrent": "Versi saat ini",
    "pastHint": "Buka versi tetap di tab baru dengan pengaturan terpisah atau unduh file HTML. Versi saat ini tidak berubah.",
    "openPast": "Buka",
    "savePast": "Unduh",
    "pastAll": "Tampilkan semua versi",
    "pastLoading": "Memuat…",
    "pastEmpty": "Belum ada versi sebelumnya.",
    "pastUnavailable": "Periksa koneksi internet dan buka kembali riwayat versi."
  },
  "vi": {
    "pastTitle": "Lịch sử phiên bản",
    "pastCurrent": "Phiên bản hiện tại",
    "pastHint": "Mở phiên bản cố định trong thẻ mới với cài đặt riêng hoặc tải tệp HTML. Phiên bản hiện tại không thay đổi.",
    "openPast": "Mở",
    "savePast": "Tải xuống",
    "pastAll": "Hiện tất cả phiên bản",
    "pastLoading": "Đang tải…",
    "pastEmpty": "Chưa có phiên bản cũ.",
    "pastUnavailable": "Kiểm tra kết nối rồi mở lại lịch sử phiên bản."
  },
  "th": {
    "pastTitle": "ประวัติเวอร์ชัน",
    "pastCurrent": "เวอร์ชันปัจจุบัน",
    "pastHint": "เปิดเวอร์ชันเก่าที่ไม่อัปเดตอัตโนมัติในแท็บใหม่โดยแยกการตั้งค่า หรือดาวน์โหลดไฟล์ HTML เวอร์ชันปัจจุบันจะไม่เปลี่ยนแปลง",
    "openPast": "เปิด",
    "savePast": "ดาวน์โหลด",
    "pastAll": "แสดงทุกเวอร์ชัน",
    "pastLoading": "กำลังโหลด…",
    "pastEmpty": "ไม่มีเวอร์ชันเก่าให้ใช้",
    "pastUnavailable": "ตรวจสอบการเชื่อมต่อแล้วเปิดประวัติเวอร์ชันอีกครั้ง"
  }
};
  const language=()=>{
    const code=document.documentElement.lang;
    return messages[code] ? code : /^zh/i.test(code) ? (/Hans|CN/i.test(code)?'zh-CN':'zh-TW') : messages[code.split('-')[0]] ? code.split('-')[0] : 'en';
  };
  const target=document.getElementById('appGuide');
  const style=document.createElement('style');
  style.textContent="/* Keep the release chooser inside Help. Allow long labels and large text. */\n#versions, #versions * { box-sizing:border-box }\n#versions { margin-block:1rem; border-block:1px solid color-mix(in srgb, currentColor 22%, transparent); overflow-wrap:anywhere }\n#versions summary { display:list-item; margin:0; padding-block:12px; min-height:46px; font-weight:600; cursor:pointer }\n#versions[open] { padding-bottom:10px }\n#versions p { margin:6px 0 12px; font-size:.94rem; line-height:1.5 }\n.current-version { font-weight:600 }\n#pastVersions { list-style:none; padding:0; margin:0 }\n#pastVersions li { display:flex; align-items:center; gap:6px; padding:8px 0; border-top:1px solid color-mix(in srgb, currentColor 22%, transparent); flex-wrap:wrap }\n#pastVersions div { flex:1 0 6rem; font-weight:600; font-variant-numeric:tabular-nums }\n#pastVersions time { display:block; font-weight:400; font-size:.85rem; color:inherit }\n#pastVersions a,#allVersions { position:static; height:auto; border:0; margin:0; display:flex; align-items:center; justify-content:center; font:inherit; color:inherit; background:color-mix(in srgb, currentColor 13%, transparent); text-decoration:none; padding:8px 12px; border-radius:12px; min-width:48px; min-height:44px; text-align:center; touch-action:manipulation }\n#pastVersions span { display:flex; flex-wrap:wrap; gap:6px; flex:2 0 max-content; max-width:100% }\n#pastVersions a { flex:1 0 auto; min-width:4rem; max-width:100%; overflow-wrap:break-word }\n#allVersions { width:100%; margin-top:4px; cursor:pointer }\n#versions [hidden] { display:none }\n#versions :focus-visible { outline:2px solid currentColor; outline-offset:-2px }\n#pastVersions a:active { opacity:.72 }\n\n#versions {text-align:start;font-size:1rem;line-height:1.4; max-width:100%;flex-shrink:0} #appGuide {max-height:85dvh;overflow:auto} #versions summary{color:inherit} #pastVersions a{width:auto} #pastVersions li{list-style:none} #versions[open] {display:block}";
  document.head.append(style);
  const versionsMarkup="    <details id=\"versions\">\n      <summary data-text=\"pastTitle\">Version history</summary>\n      <div class=\"current-version\"><span data-text=\"pastCurrent\">Current version</span> <bdi id=\"activeVersion\" dir=\"ltr\"></bdi></div>\n      <p data-text=\"pastHint\"></p>\n      <p id=\"versionNotice\" role=\"status\" hidden></p>\n      <ul id=\"pastVersions\"></ul>\n      <button id=\"allVersions\" type=\"button\" data-text=\"pastAll\" hidden>Show all versions</button>\n    </details>";
  const moreAppsLink=target.querySelector('#moreApps');
  if(moreAppsLink)moreAppsLink.insertAdjacentHTML('beforebegin',versionsMarkup);
  else target.insertAdjacentHTML('beforeend',versionsMarkup);
  const panel = document.getElementById('versions');
  const list = document.getElementById('pastVersions');
  const notice = document.getElementById('versionNotice');
  const more = document.getElementById('allVersions');
  const recent = 3;
  let rows = [], state = '', expanded = false;
  const number = version => Number(version.slice(1));
  const make = (tag,text) => {
    const node = document.createElement(tag);
    node.textContent = text;
    return node;
  };

  function render() {
    const lang = language();
    const words = messages[lang];
    notice.textContent = state ? words[state] : '';
    notice.hidden = !state;
    more.hidden = rows.length<=recent || expanded;
    list.replaceChildren();
    for (const {version,date} of rows.slice(0,expanded ? rows.length : recent)) {
      const row = document.createElement('li');
      const meta = document.createElement('div');
      const stamp = make('time',date);
      stamp.dateTime = date;
      const tag = make('bdi',version);
      tag.dir = stamp.dir = 'ltr';
      meta.append(tag,stamp);
      const path = './history/'+version+'.html';
      const open = make('a',words.openPast);
      open.href = path+'?lang='+encodeURIComponent(document.documentElement.dataset.nameLanguage || lang);
      open.target = '_blank';
      open.rel = 'noopener noreferrer';
      const download = make('a',words.savePast);
      download.href = path;
      download.download = 'typingTest-'+version+'.html';
      for (const link of [open,download]) link.setAttribute('aria-label',link.textContent+' '+version);
      const actions = document.createElement('span');
      actions.append(open,download);
      row.append(meta,actions);
      list.append(row);
    }
  }

  async function load() {
    if (!panel.open || state==='pastLoading') return;
    expanded = false;
    rows = [];
    state = 'pastLoading';
    render();
    const request = new AbortController();
    const timer = setTimeout(()=>request.abort(),10000);
    try {
      const response = await fetch('./history/index.json',{cache:'no-store',signal:request.signal});
      if (!response.ok) throw Error();
      const releases = await response.json();
      if (!Array.isArray(releases) || releases.some(item=>typeof item?.version!=='string' || typeof item.date!=='string' ||
          !/^v\d{3,}$/.test(item.version) ||
          !/^\d{4}-\d{2}-\d{2}$/.test(item.date))) throw Error();
      rows = releases.filter(item=>number(item.version)<number(RELEASE));
      state = rows.length ? '' : 'pastEmpty';
    } catch {
      state = 'pastUnavailable';
    } finally {
      clearTimeout(timer);
      render();
    }
  }
  document.getElementById('activeVersion').textContent = RELEASE;
  panel.addEventListener('toggle',load);
  more.onclick = () => {
    expanded = true;
    render();
    list.children[recent]?.querySelector('a')?.focus({preventScroll:true});
  };
  function translate(){
    for (const el of panel.querySelectorAll('[data-text]')) el.textContent=messages[language()][el.dataset.text];
    if(panel.open)render();
  }
  translate();
  document.addEventListener('interfacechange',translate);
  new MutationObserver(translate)
    .observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
})();
