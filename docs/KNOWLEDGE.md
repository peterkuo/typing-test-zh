# typing-test-zh 專案知識庫

> 最後壓縮日期：2026-12-25（升級四層結構並收斂 R2）
> 本檔為 `typing-test-zh` 專案專屬知識（純標準 Markdown、隨專案 Git 保存，換任何 AI 皆可無痛接手；壓縮後 ≤ 150 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- 本機未追蹤檔 `docs/HANDOFF_FOR_CODEX.md` 的願景、否決路線與紅線已全數收斂至本檔第一～三層，原檔保留於本機，待使用者確認後自行移除或封存。

## 🎯 第一層：願景、憲法與真人原話（神聖不可動區）

### 定案索引 keep-typing-test-zh

**中打對位與組字**　確認上字後，錯、漏、多字在原文與輸入區有對應回饋，下一字重新對準。組字未完成不判錯，三個文字面保持同一幾何。

回測方式　首字前、句中連續多打、行邊界、修正、組字前後逐步核對。標示不得插入文字或改變換行、計分與跟隨。

依據為本層原有決議與交接。歷史對照 v011（d9b68621ab2327e2ef8b71407f0d8c59f76e06c4），僅作相關行為參考。v017 核對。回測方式是驗證建議，不能推定真人核准整版。

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。任何 AI 接手前必先完整閱讀此區。

### 專案願景與「為什麼要做」
- 解決傳統中打測速軟體「範例文章假、易被背題庫」與「錯一字整段錯位判錯」兩大痛點；維持純 HTML/CSS/Vanilla JS 單檔離線、零建置、歡迎魔改，測出真實中文輸入速度。

### 🏛️ 不可動憲法原則
- **防背題＋注音友善**：全面採用語法短句情境生成（每 2～4 句共用情境，繁簡各 45 主題），確保注音輸入法上下文自動選字正常；**禁止回頭做無語意純隨機詞流**。
- **錯一字不連鎖判錯**：計分核心採前綴最小編輯距離序列對齊（`align()`），替換／漏字／多字各算 1 錯並立即接回原文；未確認的組字區間不判錯。
- **全螢幕零外層捲動**：`body.test-mode` 鎖定 `100dvh; overflow: hidden;`；非測驗模式的 `.live-bar` 使用 `position: static`，不浮動遮擋畫面。
- **注音 Esc 與全螢幕保護**：`requestFullscreen()` 須於點擊事件當下同步呼叫（搭配 `reset(true)`）；`fullscreenchange` 不可中斷 `body.test-mode` 或計時器。
- **介面語言與題文字形分離**：介面支援繁簡中文（18 語名稱用於分頁與安裝）；題文字形獨立保存，輸入與計分**不**自動轉繁簡。
- **單檔離線與來源同步**：`index.html` 為單一來源，修改後須執行 `node tools/prepare-preview.mjs` 同步產出 `typingTest.html` 與 `中打測速_防背題.html`；兩份不含線上服務或個人資料，且與含題庫匯出分開。

### 🗣️ 真人關鍵原話摘錄（原汁原味保留，公開專案不含個資）
- `2026-12`（純詞流否決）：指出純詞頻隨機詞串「對注音輸入法不利」——無語意會讓上下文選字失效、平常打字也沒有這種情境，確立全面採用語法短句生成。
- `2026-12`（多人排行否決多列賽道）：實測發現多列賽車進度條「人多時非常佔垂直空間，會把輸入區擠到看不到字」，拍板改為頂端單列橫向排行條。
- `2026-12`（詞庫豐富度）：「至少達大學畢業生認得的字都有機會出現」，檔案多幾十 KB 沒關係，重點是豐富度與自然度。
- `2026-12`（品味與取捨）：重視實際打字手感（特別是注音輸入法）與畫面空間利用率；看起來炫但會干擾視線、擠壓輸入區或讓注音難打的特效一律捨棄。

## 💡 第二層：給人看的技術真相與決策依據（消滅 AI 黑盒）

- `2026-12-21`｜公開 MQTT 通道隱私限制｜跨裝置對戰僅走公開 EMQX broker（`wss://broker.emqx.io:8084/mqtt`），無端到端加密與帳號驗證，任何人可讀房號、暱稱與題文，介面須明示勿傳私密資料；斷線時保留同機分頁 `BroadcastChannel`。｜若需私密對戰可替換 `MP_BROKERS` 自架節點。
- `2026-12-21`｜離線單檔不會自動更新｜下載的 `typingTest.html` / `中打測速_防背題.html` 採嚴格 CSP 零網路依賴，固定版本且剝除 `versions.js`、`sw.js`、MQTT 與統計；要新版須連網開正式站或安裝版更新後重下。｜保留瀏覽器自動更新與安裝版手動更新雙快取分離。
- `2026-12-25`｜`localStorage` 鍵名契約與 `schemaVersion`｜`tools/history.mjs` 靠正規式替換字面 `localStorage.(getItem|setItem|removeItem)(` 來隔離歷史版本資料；故不可包成變數間接呼叫。主鍵 `typing-room:typing-room-v2` 自 v014 起寫入 `schemaVersion: 1`，舊資料無痛相容、損毀 JSON 安全降級。
- `2026-12-25`｜主頁 44px 觸控與測驗矮螢幕取捨｜R2 規範要求主要互動 ≥ 44×44px，但 `body.test-mode` 在 `390x380`／`320x568` 等矮螢幕必須保住零外層捲動與第三行跟隨；故主頁／彈窗拉齊 44px，測驗模式內控制列仍依 `--control`（30–38px）容器自適應。
- `2026-12-25`｜Zero CDN Drift 與固定路徑統計｜無任何外部字體/CSS/JS CDN；正式站僅於連線、非 iframe 時送出無參數 GoatCounter 固定路徑計數（本機預覽與離線單檔完全不送），並保留 Google Search Console 驗證標籤。

## ⭐ 第三層：核心決策與踩坑解法（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-21`（v008）｜移除 HiveMQ 備援，僅留 EMQX WSS＋同機 `BroadcastChannel`｜HiveMQ 條款明禁正式／開發／驗收使用。
- `2026-12-21`（v009–v010）｜自動跟隨鎖定可見第三行；窄直向題文/輸入約 55/45、控制列排兩排｜兼顧回看前行與改錯定位，保住輸入區空間。
- `2026-12-21`（v011）｜繁簡兩套獨立 45 主題詞庫與權重（繁：小麥注音 `phrase.occ`；簡：jieba `dict.txt`）｜避免即時轉寫導致用詞失真，可由 `tools/check-frequencies.mjs` 複核。
- `2026-12-25`（v013–v014）｜R053 分享按鈕置於主頁 `.header-tools` 與結算 `#results`（公開正式站 URL＋1.8s 不擠版 Toast）；R042 頁首與「？」版號旁顯示 `by TaiOne` 並置底 `#moreApps`；線上版補 inline SVG favicon 與 Open Graph。
- `2026-12-25`（v014）｜補齊 GitHub Actions CI（`.github/workflows/verify.yml` + `tools/smoke.mjs`）｜既有 `tools/browser-check.cjs` 綁 Windows Edge，CI 改跑 `prepare-preview --check`、`node --test` 與 Playwright Chromium 煙霧測試。

### 踩坑與解法（防重踩）
- `.text-surface` 三層幾何（`#reference`、`#typing`、`#inputMirror`）字型、字級、行高、內距、`scrollbar-gutter` 與 `--follow-bottom` 須完全同步，否則錯字波浪底線偏移。
- 詞庫品管：`{ v, o }` 組內動詞須能搭每個受詞，提防正負語意衝突、重複詞與人稱錯置；改後繁簡各抽讀 ≥ 20 句並跑 `node --test` 十萬句檢查。
- `versions.js` 預設插在 `#appGuide` 尾端；R042 `#moreApps` 須改由 `versions.js` 執行 `beforebegin` 才維持最底。
- `#appGuide` 與 `.mp-status` / `.mp-badge` 原先寫死淺色背景，深色主題會刺眼白底；v014 起統一對齊 `--surface`／`--ink`／`--accent` 與暗色規則。
- `weakness` 若讀入損毀 JSON（如 `null`、非純物件或 `__proto__`）會導致 `renderWeakness()` 拋錯；v014 新增 `sanitizeWeakness()` 並將「讀取損毀」與「寫入失敗」分離處理。
- 舊初篩誤報 `index.html` 重複 `id="embeddedData"`，實為 JS 字串比對／正規式各 1 次，真實 DOM 唯一。
- 共用 Local 清單曾對舊檔名 `typingTest.html` 回 404，獨立預覽伺服器與 Pages 須分開驗證。

## 📥 第四層：近期討論收件區（待壓縮）

- `2026-12-25`（v014 已驗證並封存 v013 發布）｜全面升級 R2 規範（`d6540e5`）：四層 `KNOWLEDGE.md`、CSS Design Tokens、WCAG AA 對比度（實測 5.45–15.11:1）、`prefers-reduced-motion`、主頁與彈窗 44px 對齊、深色模式彈窗修正、1.8s 浮動 Toast、`?` 開說明快捷鍵、Open Graph、`schemaVersion: 1`＋`sanitizeWeakness()`、全域錯誤逃生條、`tools/smoke.mjs` 與 `.github/workflows/verify.yml`。


## 領域與參考關係

```knowledge-links
{"app":"typing-test-zh","domain":"中文打字","families":[],"links":[]}
```
