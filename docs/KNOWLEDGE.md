# typing-test-zh 專案知識庫

> 最後壓縮日期：2026-12-25（初次整理）
> 本檔只記錄 `typing-test-zh` 專案專屬的關鍵原則、決策與踩坑（壓縮後建議 ≤ 120 行，不抄錄全域共通規範）。完整規則見 `../webapp-kit/docs/KNOWLEDGE.md`。

## ⚠️ 待裁決衝突／待確認是否過時

- 本機未追蹤檔 `docs/HANDOFF_FOR_CODEX.md` 之核心紅線已全數收錄至本檔（第一、二層），原檔留待使用者確認後自行移除或封存。

## 🏛️ 第一層：憲法原則（不可動底線）

> 僅在使用者明確拍板後才可增修或廢止；壓縮時不得自動刪除或改寫。

- **防背題＋注音友善**：全面採用語法短句情境生成（每 2～4 句共用情境，繁簡各 45 主題），確保注音輸入法上下文自動選字正常；**禁止回頭做無語意純隨機詞流**。
- **錯一字不連鎖判錯**：計分核心採前綴最小編輯距離序列對齊（`align()`），替換／漏字／多字各算 1 錯並立即接回原文；未確認的組字區間不判錯。
- **全螢幕零外層捲動**：`body.test-mode` 鎖定 `100dvh; overflow: hidden;`；非測驗模式的 `.live-bar` 使用 `position: static`，不浮動遮擋畫面。
- **注音 Esc 與全螢幕保護**：`requestFullscreen()` 須於點擊事件當下同步呼叫（搭配 `reset(true)`）；`fullscreenchange` 不可中斷 `body.test-mode` 或計時器。
- **介面語言與題文字形分離**：介面支援繁簡中文（18 語名稱用於分頁與安裝）；題文字形獨立保存，輸入與計分**不**自動轉繁簡。
- **單檔離線與來源同步**：`index.html` 為單一來源，修改後須執行 `node tools/prepare-preview.mjs` 同步產出 `typingTest.html` 與 `中打測速_防背題.html`；兩份不含線上服務或個人資料，且與含題庫匯出分開。

## ⭐ 第二層：核心重點與現行決策（按重要度排序）

### 關鍵決策（為何這樣做）
- `2026-12-21`（v008）｜移除 HiveMQ 備援，僅保留 EMQX 公開 WSS＋同機 `BroadcastChannel`｜HiveMQ 條款明禁正式／開發／驗收使用｜捨棄雙公開 broker 備援。
- `2026-12-21`（v009）｜自動跟隨以各欄可見第三行為目標｜兼顧前行回看與改錯定位，關閉跟隨即撤留白並保留自由捲動｜捨棄強制捲底。
- `2026-12-21`（v010）｜多人排行維持頂端單列橫向藥丸、窄直向控制列排兩行且題文/輸入約 55/45｜人多不擠壓輸入區，並保住第三行跟隨｜捨棄多列賽車跑道。
- `2026-12-21`（v011）｜繁簡兩套獨立 45 主題詞庫與權重（繁：小麥注音 `phrase.occ`；簡：jieba `dict.txt`）｜避免即時轉寫導致用詞失真，詞頻可透過 `tools/check-frequencies.mjs` 複核。
- `2026-12-25`（v013）｜R053 歸類為「成果／互動／帶參數設定型 App」，分享按鈕置於主頁 `.header-tools` 與結算區 `#results`；主頁 `<header>` 補齊 R042 `vXXX by TaiOne`；線上版補 inline SVG data URI favicon（離線單檔由 `prepare-preview.mjs` 剝除以守住零 `<link>` 規則）。
- 保留「忽略標點符號」於全螢幕控制列、匯入 `.md` 自動清語法、對戰中隱藏「重來」且提前交卷不中斷他人、保留 Google Search Console 驗證標籤與正式站固定路徑 GoatCounter。

### 踩坑與解法（防重踩）
- `.text-surface` 三層幾何（`#reference`、`#typing`、`#inputMirror`）的字型、字級、行高、內距、`scrollbar-gutter` 與 `--follow-bottom` 須完全同步，否則錯字波浪底線偏移。
- 詞庫品管：`{ v, o }` 組內每個動詞須能搭每個受詞，提防正負語意衝突（免得接正面目標）、重複詞與人稱錯置；改後須繁簡各抽讀 ≥ 20 句並跑 `node --test` 十萬句測試。
- `versions.js` 預設插在 `#appGuide` 尾端；R042 `#moreApps` 連結須改由 `versions.js` 執行 `beforebegin` 才不會被歷史版本推離底部。
- 舊初篩誤報 `index.html` 重複 `id="embeddedData"`，實為 JS 字串比對／正規式各出現 1 次，真實 DOM 僅有 1 個 `<script id="embeddedData">`。
- 公開清單 Local 曾對舊檔名 `typingTest.html` 回 404，獨立預覽伺服器與 Pages 須分開驗證。

## 📥 第三層：近期討論收件區（待壓縮）

- `2026-12-25`（v012–v013 已收尾並發布）｜補齊 R042（頁首與「？」版號旁 `by TaiOne` 純文字＋底部 `#moreApps` 公開清單連結，修正 `versions.js` 插入順序）、R053（主頁與結算分享按鈕）與輕量 SVG favicon；已向共通規範立案 R090、R091。
