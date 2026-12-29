# AGENTS.md — AI 接手與魔改指南

這份文件是專為 AI 程式助手（Antigravity、Claude Code、Codex、Cursor 等）與想快速魔改本專案的開發者準備的接手地圖。

## 1. 專案定位與核心原則

- 先讀相鄰 webapp-kit 的共用規範與交接，依兩階段授權、收件匣和鎖定流程操作。打字以電腦和實體鍵盤為主。介面支援繁簡中文，分頁與安裝名稱支援 18 語。題文字形、介面語言各自保存，不轉換計分輸入。
- **防背題＋注音友善**：預設不使用固定範例文章，而是透過繁簡各 45 個主題即時組句，每 2～4 句共用一個情境，確保注音輸入法（新注音／自然輸入法等）的上下文自動選字正常運作。
- **錯一字不連鎖判錯**：計分核心採用前綴最小編輯距離序列對齊（`align()`），容許替換、漏字、多字後自動重新接回原文。
- **全螢幕零外層捲動**：測驗模式（`body.test-mode`）嚴格鎖定 `100dvh; overflow: hidden;`，確保頂端統計列、多人即時排行條、雙欄文章與輸入區、頁尾控制列同時可見。

## 2. 檔案結構與同步規則

| 檔案 | 用途 |
| --- | --- |
| `index.html` | GitHub Pages 線上入口（`https://peterkuo.github.io/typing-test-zh/`） |
| `中打測速_防背題.html` | 供使用者直接下載離線開啟的單檔副本 |
| `README.md` | 專案介紹與使用說明 |
| `AGENTS.md` | 本文件（AI 接手架構與修改注意事項） |
| `LICENSE` | MIT 授權條款 |

> 不再手抄首頁。index.html 為來源，opencc.js 與 simplified.js 提供轉換及兩套獨立的情境詞庫。首頁及授權、產製工具或相依有改動時執行 node tools/prepare-preview.mjs，同步產生 typingTest.html 與中打測速_防背題.html。兩者必須相同，不含線上服務。提交時包含兩份。發布前驗證已測的預覽號，禁止另加版。

## 3. 單檔內部架構地圖

主要操作在 index.html，歷史選單在 versions.js，安裝與瀏覽器快取在 sw.js。

### A. 樣式與主題系統（`<style>`）
- **共用排版幾何（`.text-surface`）**：原文區（`#reference`）、輸入框（`#typing`）與底層錯誤標示鏡像層（`#inputMirror`）共用完全一致的字型、字級（`--type-size`）、行高（`--type-line`）、內距與 `scrollbar-gutter: stable`。**修改其中一個的字體／間距時，三者必須保持同步，否則錯字底線會偏移。**
- **三種主題**：透過 `body[data-theme="light" | "eyecare" | "dark"]` 切換。
- **專注全螢幕排版**：`body.test-mode` 隱藏頁首、設定區與歷史紀錄，並以 `flex-direction: column; height: 100dvh` 分配空間；多人對戰時加上 `body.mp-racing` 顯示頂端單列即時排行條（`#mpRaceTrack`）並隱藏單人「重來」按鈕。

### B. 詞頻語法短句生成引擎

- 為相容已安裝版的快取路徑，simplified.js 同時存放 twPractice、cnPractice 與共用的 createPracticeBank。先選題文字形，再取該套動詞、受詞、句型、字詞和資料來源。別用介面語言決定題文。不要即時轉換自動題文。
- 每列包含類別、主題、動詞、受詞、起句、承接、發展、結尾和兩句情境的獨立短結尾。% 插入域內動賓組合，@ 插入語文情境引用的詞。方括號裡用斜線分隔同一語法位置的選項。組內每個動詞都要能接每個受詞，所有選項都要能自然相接，不能靠程式事後刪贅詞。提防正負語意衝突、重複詞及人稱錯置。
- 依原始次數、平方根或等機率抽樣，無原始次數的片語給一單位平滑權重。依語系與分布分開輪替動詞和每個動詞的受詞。字卡在同字形內輪替，切換權重後從未用詞繼續抽。只存於記憶體。保留既有 zipf 設定鍵。
- practiceDoc 供單人、弱點加強與對戰共用。先完成整個情境才檢查字數。弱點加強按整段涵蓋的常錯字數優先，不能把後半句拆給另一段。保持原有判分、組字與第三行跟隨。
- 修改資料須對照 docs/RIGHTS.md 的原始檔核實詞頻，兩種字形各實際生成並閱讀至少 20 句，再跑 node --test 的各十萬句檢查。記錄有效字種、不同搭配、重複與抽讀限制。詞卡字種與日常敘事的字種要分清楚。

### C. 核心測速、輸入法保護與最小編輯距離對齊
- 測驗中自動跟隨以各欄可見的第三行為目標。以實際折行、游標鏡像與題文比對位置計算。保留底部捲動空間時不可在使用者文章或輸入值加字。關閉跟隨要撤掉留白，不可強制定位。
- `chars(s, ignore)` / `normalize(s, ignore)`：使用 `Intl.Segmenter` 切分字元，移除空白與換行；`ignore=true` 時以 `/\p{P}/gu` 移除標點。
- `align(reference, input)`：動態規劃計算前綴最小編輯距離，回傳 `ops`（`correct` / `sub` / `ins` / `del`）、`counts` 與最佳終點 `end`。長文章運算量大時透過內嵌 Blob `Worker`（`getAlignmentWorker()`）在背景執行。
- **注音／IME 組字保護**：監聽 `compositionstart` / `compositionend`，組字期間（`composing === true`）記錄 `compositionRange`，`overlayFeedback()` 會跳過正在組字的區間不標錯，同時保留前面已確認字元的錯誤標示。
- **全螢幕與 Esc 相容**：注音使用者常按 `Esc` 清除組字（會觸發退出瀏覽器全螢幕），因此 `fullscreenchange` **不會**中斷 `body.test-mode` 或計時器；只有在點擊「開始測驗／開始比賽」的使用者事件當下同步呼叫 `requestFullscreen()`，並以 `reset(true)` 避免誤退全螢幕。

### D. 常錯字弱點分析與自訂文章
- `weakness`：存於 `localStorage`，結構為 `{ [char]: { sub, del, wrongAs: { [typed]: count } } }`。
- `generateWeaknessDoc()`：批量生成候選句，依命中前 15 個常錯字的分數排序組出「弱點加強篇」。
- `stripMarkdown(md)`：匯入 `.md` 檔時自動剝除 frontmatter、程式碼區塊、圖片、網址與 Markdown 格式符號。

### E. 零伺服器多人即時對戰（`mp`）
- **雙通道傳輸**：
  - 跨裝置：內嵌極簡純 JS **MQTT v3.1.1 over WebSocket**（連線至 `wss://broker.emqx.io:8084/mqtt`，無其他雲端備援，斷線時保留同機分頁同步，主題 `typing-room-zh/v1/<ROOM_CODE>`）。
  - 同機離線：`BroadcastChannel('typing-room-mp:<ROOM_CODE>')`。
  - 訊息皆附 `mid` 並透過 `mp.seenMids` 去重。
- **訊息格式**：`hello`、`ping`、`leave`、`start`（房主廣播動態生成的 `text`、`duration`、`startAt`）、`progress`（廣播 `typed`、`progress`、`net`、`accuracy`、`finished`、`elapsed`）。
- **URL 邀請**：開啟 `?room=XXXXXX` 自動開啟對戰視窗並帶入房號。

### F. 本機儲存與統計
- `localStorage` 鍵值：`typing-room:typing-room-v2`（儲存 `docs`、`selected`、`history`、`mode`、`genConfig`、`duration`、`uiPrefs`、`weakness`、`mpNick`）。
- 只有正式站啟用 GoatCounter。另存工具和含題庫匯出保持分開。不可從執行中的頁面或使用者資料產製空白工具。

## 4. 修改後驗證

依 README 執行預覽產製、--check、node --test 與 node tools/browser-check.cjs。確認兩個語言設定、組字、成績、三個下載入口與冷啟動。核對歷史隔離與已安裝版本不被瀏覽器更新。實機結果分開記錄。

## 5. 歡迎魔改方向

- **中英數混合模式**：在兩套情境詞庫中新增包含英文縮寫（API、PDF、Excel）與數字百分比的領域或開關。
- **考後速度走勢圖與退格率**：在 `begin()` 起每 10～15 秒紀錄一次當下正確字速，於 `#results` 用輕量 inline SVG 畫折線圖，並統計 `Backspace` 次數。
- **離線同題代碼（Seeded PRNG）**：將 `Math.random()` 換成可選種子的 Mulberry32 PRNG，讓封閉內網環境也能輸入 6 碼題號考同一篇防背題文章。
- **頒獎台戰報匯出**：在 `#mpPodiumModal` 加上一鍵複製文字戰報或下載 CSV 成績表。
- **自訂 MQTT Broker**：若學校／企業內網封鎖公開 broker，只需替換 `MP_BROKERS` 陣列即可指向自架的 Mosquitto / EMQX WebSocket 節點。


維護「中打對位與組字」前、送驗與交付前，先讀 [知識庫第一層](docs/KNOWLEDGE.md) 的 `keep-typing-test-zh` 及原決議。依 [驗收索引](tools/test-profile.json) 與前版獨立封存比對。缺件、衝突或改變真人取捨時，暫停相關自動改寫及放行，保留原始證據。 執行 `node --test tests/constitution.test.mjs`。指紋異動須核對前一份獨立封存與取代授權，不得為使測試通過而重建。
