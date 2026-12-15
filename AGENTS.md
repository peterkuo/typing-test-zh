# AGENTS.md — AI 接手與魔改指南

這份文件是專為 AI 程式助手（Antigravity、Claude Code、Codex、Cursor 等）與想快速魔改本專案的開發者準備的接手地圖。

## 1. 專案定位與核心原則

- **零建置、單檔離線架構**：整個應用是一個完全自包含的單一 HTML 檔案（純 HTML + CSS + Vanilla JS，無 bundler、無 npm 依賴、無外部 JS 框架）。請盡量維持「雙擊 HTML 即可離線開啟」的特性。
- **防背題＋注音友善**：預設不使用固定範例文章，而是透過 24 大領域的動賓搭配與 11 種中文語法句型即時組句，確保注音輸入法（新注音／自然輸入法等）的上下文自動選字正常運作。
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

> **重要同步規則**：`index.html` 與 `中打測速_防背題.html` 目前內容完全一致。修改功能後請務必同步兩份檔案（例如改完 `中打測速_防背題.html` 後直接複製覆蓋 `index.html`）。

## 3. 單檔內部架構地圖

整個程式集中在單一 HTML 檔中，由上而下分為五大區塊：

### A. 樣式與主題系統（`<style>`）
- **共用排版幾何（`.text-surface`）**：原文區（`#reference`）、輸入框（`#typing`）與底層錯誤標示鏡像層（`#inputMirror`）共用完全一致的字型、字級（`--type-size`）、行高（`--type-line`）、內距與 `scrollbar-gutter: stable`。**修改其中一個的字體／間距時，三者必須保持同步，否則錯字底線會偏移。**
- **三種主題**：透過 `body[data-theme="light" | "eyecare" | "dark"]` 切換。
- **專注全螢幕排版**：`body.test-mode` 隱藏頁首、設定區與歷史紀錄，並以 `flex-direction: column; height: 100dvh` 分配空間；多人對戰時加上 `body.mp-racing` 顯示頂端單列即時排行條（`#mpRaceTrack`）並隱藏單人「重來」按鈕。

### B. 詞頻語法短句生成引擎
- `SHARED`：共用時間詞、助動詞、副詞（含成語）、因果／轉折／條件／目的連接詞。
- `DOMAINS`（24 個領域）與 `EXTRA_POOLS`（進階詞彙擴充層）：每個領域包含 `group`（`work` / `life` / `growth` / `society` / `humanities`）、`subjects`、`actions`（`{ v: [...], o: [...] }` 動賓搭配群組）、`causes`、`goals`、`outcomes`。
- `pickWeighted(list, profile, avoid)`：依 `zipf` / `balanced` / `uniform` 權重抽樣，並對近期用過的詞彙降權（`base * 0.03`）避免重複。
- `generateAutoDoc()`：從 11 種語法句型中輪換組句，並以正則清理偶發贅詞。
- **擴充詞庫規範**：
  - 同一 `{ v, o }` 群組內的每個動詞都必須能與該群組的每個受詞自然搭配。
  - `goals` 一律寫成動詞片語（不要帶主詞），才能自然接在「希望可以／以便／就比較能」後方。
  - 所有列表請依「常見高頻 → 進階詞彙」由前到後排序，以符合 Zipf 抽樣假設。

### C. 核心測速、輸入法保護與最小編輯距離對齊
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
  - 跨裝置：內嵌極簡純 JS **MQTT v3.1.1 over WebSocket**（連線至 `wss://broker.emqx.io:8084/mqtt`，備援 `wss://broker.hivemq.com:8884/mqtt`，主題 `typing-room-zh/v1/<ROOM_CODE>`）。
  - 同機離線：`BroadcastChannel('typing-room-mp:<ROOM_CODE>')`。
  - 訊息皆附 `mid` 並透過 `mp.seenMids` 去重。
- **訊息格式**：`hello`、`ping`、`leave`、`start`（房主廣播動態生成的 `text`、`duration`、`startAt`）、`progress`（廣播 `typed`、`progress`、`net`、`accuracy`、`finished`、`elapsed`）。
- **URL 邀請**：開啟 `?room=XXXXXX` 自動開啟對戰視窗並帶入房號。

### F. 本機儲存與統計
- `localStorage` 鍵值：`typing-room:typing-room-v2`（儲存 `docs`、`selected`、`history`、`mode`、`genConfig`、`duration`、`uiPrefs`、`weakness`、`mpNick`）。
- 頁面底部附有 GoatCounter 統計腳本（若自行 Fork 部署，記得換成自己的站點代碼或移除）。

## 4. 修改後建議驗證指令

本專案無需安裝套件，只要本機有 Node.js，改完後執行以下腳本即可一次驗證 JS 語法、DOM ID 完整性與詞句生成品質：

```bash
node -e '
const fs = require("fs");
const html = fs.readFileSync("index.html", "utf8");
const scripts = [...html.matchAll(/<script(?:[^>]*)>([\s\S]*?)<\/script>/g)];
const mainScript = scripts[1][1];
new Function(mainScript);
const ids = new Set([...mainScript.matchAll(/\$\x27([^\\\x27]+)\x27/g)].map(m => m[1]));
const missing = [...ids].filter(id => !html.includes(`id="${id}"`) && id !== "mirrorCaret");
console.log("Syntax OK | Missing IDs:", missing);
'
```

## 5. 歡迎魔改方向

- **中英數混合模式**：在 `DOMAINS` 中新增包含英文縮寫（API、PDF、Excel）與數字百分比的領域或開關。
- **考後速度走勢圖與退格率**：在 `begin()` 起每 10～15 秒紀錄一次當下正確字速，於 `#results` 用輕量 inline SVG 畫折線圖，並統計 `Backspace` 次數。
- **離線同題代碼（Seeded PRNG）**：將 `Math.random()` 換成可選種子的 Mulberry32 PRNG，讓封閉內網環境也能輸入 6 碼題號考同一篇防背題文章。
- **頒獎台戰報匯出**：在 `#mpPodiumModal` 加上一鍵複製文字戰報或下載 CSV 成績表。
- **自訂 MQTT Broker**：若學校／企業內網封鎖公開 broker，只需替換 `MP_BROKERS` 陣列即可指向自架的 Mosquitto / EMQX WebSocket 節點。
