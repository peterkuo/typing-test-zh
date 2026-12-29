# 中打測速交接

## v017 · 中打對位與組字（定案追溯）

沿用已驗預覽版號，經使用者核准發布。多字用原文邊線定位，沿用原對齊與字距。見 [知識庫第一層](KNOWLEDGE.md) 的 `keep-typing-test-zh` 與 [驗收範圍](../tools/test-profile.json)。相關修改先對照原例、邊界和恢復步驟。裝置能力另驗，索引不代表實機通過。


## v015 REVIEW.md Top 3 修繕、首頁 80/20 瘦身與 R098/R099 落地（2026-12-26）
- 授權與範圍：批次 `BatchA-PublicRem` 全量自動化校準授權，依 `docs/REVIEW.md`（原評分 80）直接實作 Top 3 高槓桿修繕與關鍵 UX 改善、測試驗證並提交推送；保留未追蹤本機檔 `docs/HANDOFF_FOR_CODEX.md`（不納入 Git）。
- 已完成項目：
  - **Top 1 消除待機雙計時器＋可點擊輸入區**：非測驗狀態（`body:not(.test-mode)`）隱藏 `.live-bar`，消除與 `.card.timer` 重複的 `03:00` 倒數鐘與進度條；在 `.typing-stack` 待機狀態加入可點擊引導層 `#typingOverlayBtn`，點擊直接呼叫 `arm()` 進入專注測驗，消除輸入框鎖死無反應的挫折感。
  - **Top 2 首頁 80/20 減法＋收斂 `<header>`＋去工程師腔＋單色 SVG**：`<header>` 精簡為多人對戰（移除漸層陰影改純色扁平）、分享與「？」三入口；將 `#langSelect`（介面語言）、字體大小與三主題切換收進 `#appGuide`（？）頂端 `#prefGroup`（保留 `#testFooter` 測驗中快切）。`#autoPanel` 將 `#freqProfile`（改白話「日常高頻詞／均衡詞彙／多樣進階詞」）與 `#autoRegen` 收進「進階出題選項」摺疊，`#modeAutoBtn` 改為「防背題短文」；`#customPanel` 將編碼與匯出收進「進階匯入與匯出」摺疊。全站按鈕、標題、選單與對戰介面系統 Emoji 全面替換為 1.5px 單色線條 SVG。
  - **Top 3 補齊頒獎台分享＋遠離刪除鍵＋R098/R099**：於 `#mpPodiumModal` 新增 `#mpSharePodiumBtn`（「分享戰報」），支援複製／系統分享對戰名次、淨字速、正確率與 `?room=` 連結；`#customPanel` 將 `#deleteBtn` 推至操作列最右側拉開間距；升級 `#toast` 為 `popover="manual"` Top Layer Toast（R098，開啟 `<dialog>` 時仍顯示在最頂層），並為刪除文章、清除練習紀錄、清除弱點統計加上 5 秒「復原（Undo）」緩衝（R099）。
  - **測試與建置同步**：同步更新 `tools/smoke.mjs` 與 `tools/browser-check.cjs` 對齊 `#appGuide` 偏好設定與待機 `.live-bar` 隱藏；執行 `node tools/prepare-preview.mjs` 編版為 `v015` 並重建 `typingTest.html` 與 `中打測速_防背題.html`。
- 驗證結果：`node tools/prepare-preview.mjs --check` 通過、`node --test` 9/9 通過、`stability-lint.mjs typing-test-zh` 0 error / 0 warn、`stability-smoke.mjs typing-test-zh` 5/5 gates 全通過。
- 待辦：`webApps` 公開清單版號待總控批次同步至 `v015`（已加入 `directory-queue`）；若需封存 `v014` 至 `history/` 可於後續正式 release 流程由乾淨副本執行 `tools/publish.mjs`。

## v014 R2 規範升級、UI 打磨、錯誤逃生與 CI（2026-12-25）
- 授權與範圍：使用者全權委任升級至 `webapp-kit` `d6540e5` 最新規範、打磨 UI/互動、封存 `v013`、補齊 CI、更新四層知識庫並發布 GitHub Pages。本機保留未追蹤檔 `docs/HANDOFF_FOR_CODEX.md`（不納入 Git 提交）；不修改 `webApps` 公開清單。
- 已完成項目：
  - **四層 `docs/KNOWLEDGE.md`**：依 `webapp-kit/template/docs/KNOWLEDGE.md` 重整（🎯 願景／憲法／真人原話 → 💡 給人看的技術真相與決策依據 → ⭐ 核心決策與踩坑 → 📥 近期收件區，約 63 行，≤ 150 行）。
  - **穩健性底線**：主儲存鍵 `typing-room:typing-room-v2` 新增 `schemaVersion: 1`（無痛相容 v0 舊資料），分離「讀取損毀 JSON」與「寫入失敗」；新增 `sanitizeWeakness()` 避免 `null`/異常型別/`__proto__` 導致 `renderWeakness()` 崩潰；保留字面 `localStorage.(getItem|setItem|removeItem)(` 以相容 `history.mjs` 隔離。新增全域 `error` / `unhandledrejection` 逃生條（`#errorBanner`，附「重新載入／重設設定／關閉」）。維持 Zero CDN Drift。
  - **系列一致性與 UI 打磨**：補齊共用 CSS Design Tokens（`--bg`、`--surface`、`--ink`、`--accent`、`--line`、`--radius`、`--tap-min: 44px`）、表單與摘要 `:focus-visible`、主頁與彈窗主要按鈕 ≥ 44×44px（測驗模式 `body.test-mode` 維持矮螢幕 `--control` 不擠壓第三行跟隨）、`@media (prefers-reduced-motion: reduce)` 與動態 `scrollIntoView`、`theme-color` 隨三主題連動、WCAG AA 對比度修正（`--muted`、`live-label`/`live-unit`/`live-state`、`.diff .tail`）。修復深色模式下 `#appGuide` 白底、`.mp-status` 淺底、`.mp-code-big`/`.mp-badge` 低協調問題，並修正 `THEME_LABELS` 預先呼叫 `ui()` 的瑕疵。
  - **微互動契約、R053 與 Open Graph**：補齊 `<meta name="description">` 與 `og:type` / `og:title` / `og:description`。新增底部固定不擠版 1.8 秒自動淡出 `#toast`，並接上 `#shareAppBtn`、`#shareResultBtn`、`#mpCopyCodeBtn`／`#mpCopyLinkBtn`。新增 `?` 開說明快捷鍵（輸入框／測驗中／彈窗開啟時不攔截），`Esc` 關閉彈窗（不破壞注音退出全螢幕保護）。
  - **GitHub Actions CI**：新增 `.github/workflows/verify.yml` 與 `tools/smoke.mjs`（CI 跑 `prepare-preview.mjs --check`、`node --test`、Playwright Chromium 桌面/手機/離線煙霧測試與公開主分支部署後檢查）。
- 封存與驗證：已封存 `v013`（`5bc9ded`）至 `history/v013.html` 並更新 `history/index.json`；`prepare-preview.mjs --check` 與 `node --test` 9/9 通過。無頭 Edge CDP 11 組煙霧測試全 PASS（0 `console.error`/`pageerror`/HTTP≥400/外部請求、桌面 `1280x800` 與手機 `390x844` 無水平溢位、三主題 WCAG AA 5.45–15.11:1、深色 `#appGuide` 為 `rgb(23, 34, 38)`、主按鍵 44px、Toast 1.8s 不擠版、`?` 快捷鍵、`schemaVersion: 1` 重整還原、損毀 JSON 與惡意 `weakness` 安全降級、錯誤逃生條、`test-mode` 4 尺寸零溢位、IME 組字不計分、100.0% 交卷＋分享、繁簡雙語、離線單檔 `file://` 0 HTTP / 0 error）。
- 已知限制與下一步：手機/平板實機（iOS/iPadOS Safari、Android Chrome）、macOS 實體 `⌘S`、原生注音／拼音候選窗與跨網 EMQX 多人對戰仍待實機驗證；`webApps` 公開目錄版號待協調者批次同步至 `v014`。

## v013 R053 分享按鈕、頁首版號署名與輕量圖示（2026-12-25）
- 授權與範圍：使用者授權依判斷開工實作、Git 提交、GitHub Pages 發布並收尾。本機保留未追蹤檔 `docs/HANDOFF_FOR_CODEX.md`（內容原則已全數整併至 `docs/KNOWLEDGE.md`，可由使用者自行刪除），透過乾淨副本執行 `tools/publish.mjs` 封存 `v012` 並發布 `v013`。
- 已完成項目：
  - **R053 分享按鈕**：本專案歸類為「成果／互動／帶參數設定型 App」（含測驗成果、多人房號邀請與防背題練習），於主頁 `.header-tools` 新增 `#shareAppBtn`（🔗 分享）並於結算區 `#results` 新增 `#shareResultBtn`（📤 分享成績）；優先 `navigator.share`（取消不報成功），回退剪貼簿複製或 `prompt`，一律分享公開正式站網址且不夾帶自訂文章內容。
  - **R042 頁首版號署名**：於 `<header>` `.eyebrow` 同行右側新增純文字 `v013 by TaiOne`（`#headerVersion`，`dir="ltr"`、不可點擊、無 `tabindex`、可選取複製），與「？」說明視窗頂端 `#appVersion` 及底部 `#moreApps` 齊備。
  - **輕量 favicon**：`<head>` 補上 inline SVG data URI `<link id="appIcon" rel="icon">`，消除線上版瀏覽器自動請求 `/favicon.ico` 404；`tools/prepare-preview.mjs` 於離線單檔產製時自動剝除 `<link id="appIcon">` 以維持離線零 `<link>` 檢查。
- 測試與驗證：執行 `node tools/prepare-preview.mjs` 編為 `v013` 並同步產出 `typingTest.html` 與 `中打測速_防背題.html`；`prepare-preview.mjs --check` 與 `node --test` 9/9 通過；無頭 Edge（線上本機與離線 `file://`）驗證 0 `console.error`、0 `pageerror`、0 失敗請求（含無 `/favicon.ico` 404）、桌面 `1280x800` 與手機 `390x844` 無水平溢位、主頁與結算分享鍵正常、R042 頁首與「？」版號署名及 `#moreApps` 置底正確。
- 已知限制與下一步：手機/平板實機（iOS/iPadOS Safari、Android Chrome）、macOS `⌘S`、原生注音／拼音候選窗與跨網 EMQX 對戰仍待實機驗證；`webApps` 公開目錄版號待另行同步至 `v013`。

## v012 規範檢查與修補（2026-12-25）
- 授權與範圍：使用者授權本輪規範檢查修補、收尾文件更新、Git 提交與 GitHub Pages 發布。無 `.webapp-kit` 基準，依 `webapp-kit` 原文人工比對；本機保留未追蹤私人交接檔 `docs/HANDOFF_FOR_CODEX.md`，以乾淨副本透過 `tools/publish.mjs` 封存 `v011` 並發布 `v012`。`webApps` 公開目錄版號待另行同步。
- 已完成修補：
  - **R042 補齊**：在 `#appGuide` 頂部版號旁同列新增不可點擊、可選取複製、`dir="ltr"` 的純文字 `by TaiOne`（獨立於 `#appVersion`）；在 `#appGuide` 最底部新增 `<a id="moreApps" href="https://peterkuo.github.io/webApps/" target="_blank" rel="noopener noreferrer">`（繁簡雙語與「另開分頁」`aria-label`，觸控高 44px）。
  - **版面順序**：調整 `versions.js` 將歷史版本區塊插在 `#moreApps` 之前，確保線上版與離線單檔版連結均位於說明視窗最底部。
  - **初篩核實**：`index.html` 的重複 `id="embeddedData"` 實為誤報（真實 DOM 142 個唯一 `id`、0 重複；另兩處在 JS 檢查字串與正規式）。
  - **知識庫**：依 `webapp-kit/template/docs/KNOWLEDGE.md` 新建精簡 `docs/KNOWLEDGE.md`。
- 測試方式與結果：執行 `node tools/prepare-preview.mjs` 編為 `v012` 並同步更新 `typingTest.html` 與 `中打測速_防背題.html`；`node tools/prepare-preview.mjs --check` 通過，`node --test` 9/9 通過。無頭 Edge 隔離煙霧驗證通過桌面 `1280x800` 與手機 `390x844`（主頁、`?` 說明與 `test-mode` 零水平溢位、主按鍵可見）、R042 繁簡雙語與置底位置、IME 組字不計分、錯字修正 100.0%、繁簡異字嚴格判錯 85.7%、`localStorage` 重整還原與離線 `file://` 冷開（0 HTTP 請求、0 `console.error`/`pageerror`；線上本機僅瀏覽器自動請求 `/favicon.ico` 回 404）。
- 已知限制與未實測：手機/平板實機（iOS/iPadOS Safari、Android Chrome）螢幕鍵盤、瀏海安全區與原生安裝更新、macOS 實體 `⌘S`、原生注音／拼音候選窗與跨網 EMQX 多人對戰未實測；共用 Local 清單舊檔名 `typingTest.html` 404 另案追蹤。
- 下一步（留待下次討論）：(1) **R053 分享按鈕**（建議歸類成果／互動型，置於主頁與結算／頒獎台）；(2) 主頁 `<header>` 是否另顯示 `vXXX by TaiOne`；(3) `docs/HANDOFF_FOR_CODEX.md` 去留與是否補輕量 favicon；(4) 同步 `webApps` 公開目錄版號至 `v012` 並查驗線上 Pages。

## v011 繁簡情境題文
- 使用者指定方案 B，授權直接實作、Git 與 Pages。基準 v010（9983fe5、部署 #2549）。保留本機私人交接檔，僅從乾淨副本封存前版及發布。正式提交和清單查共用部署紀錄。
- 繁簡各 45 個主題，每段 2～4 句。兩句用單獨的短結尾，三、四句用另一條連續情節。弱點加強以完整情境篩選。對戰由房主傳題文及實際主題數。介面、第三行跟隨、全螢幕配置、計分、私人文章和統計不改。來源與核對步驟見 RIGHTS.md。
- node --test 共 9 項。固定亂數跨六種範圍、三種分布，反覆生成目標 2,000 字的文章。繁體 100,009 句，3,624 字種，11,536 組可組搭配中實出 11,298 組，33,445 段中 33,385 段不同。簡體 100,057 句，3,593 字種，11,557 組中實出 11,288 組，33,348 段中 33,305 段不同。樣本篇內無重句。字種含五個語文情境的引詞，動賓數僅計不同的動詞與受詞連接結果。跨篇仍會重逢相似的情節，尤其只選一類時。
- 逐句抽讀繁簡各逾 20 句，修正重複動賓、人物指涉、字形與不合情境的搭配。這不是每一種組合都經人工審閱。Edge 159 隔離測試通過線上、冷開單檔、另存、語系、輸入、改錯、歷史、安裝快取與同機對戰。跨行組字測試等上一段輸入完成對齊，在連續漢字換行處送出組字。手機與原生輸入法未實測，跨網對戰未連線驗證。共用 Local 首頁可開，舊檔名 typingTest.html 仍回 404，獨立伺服器與正式站分開驗證。

## v010 測驗畫面與手機控制列
- 使用者在中打測速專屬對話授權①②、保留第三行跟隨、直接 Git 與 Pages。基準 v009（40af212、部署 #2515）。不改題文、判分、對戰規則、統計及 Google 驗證。既有署名不變，Git 採指定隱私信箱。
- 測驗時把安全邊界算入可見高度。統計列和單列排行不浮動，隱藏重複欄名。控制列依容器寬度切一或兩排。窄直向題文與輸入區約 55／45，空間小時先均分以保留第三行，矮橫向並排。字級不自動縮小。視覺視窗高度獨立於跟隨開關，鏡像與輸入框用相同留白，旋轉時從容器高度重算。
- 依 README 執行 Node 與隔離 Edge 159 檢查。1366×768、800×600、390×844、320×568、390×380 等逐項測邊界、點擊及外層零捲動，另驗短視窗、模擬鍵盤、退出全螢幕、標點切換、組字改錯、同機對戰、繁簡及無網路單檔。模擬不代表手機實機鍵盤、瀏海及原生候選窗驗收。
- 發布工具須使用乾淨 main。私人交接檔留在本機，從已審查的提交建立乾淨副本再發布，依原流程封存 v009。正式部署提交與結果查共用驗收紀錄。共用 Local 舊檔名 404 另案，與 Pages 分開驗證。

## v009 自動跟隨
- 使用者直接授權實作、Git 與 GitHub Pages。基準 v008（de497fa、部署 #2409），發布時從該提交封存 v008。沿用批次 #257 建立的單檔流程，與複驗 #346 分開。本輪未動詞庫、計分、服務端點或清單工具。
- 單人和對戰共用 followReference。輸入框與標記鏡像用相同底部留白，原文用空白偽元素。前三行不捲動，之後依排版後的游標與綠框定位。窄畫面留一至兩行。組字期間不改文字與選取範圍，題文等確認後再跟進。跟隨關閉時可自行瀏覽。
- 驗證用 node --test 及 node tools/browser-check.cjs。Edge 隔離測換行、跨行退格、回頭修正、字級、視窗高度、切換跟隨、離線簡體和同機對戰。手機鍵盤與原生輸入法候選窗仍需實機確認。Local 清單的舊單檔路徑問題仍另案追蹤。正式驗收查共用部署紀錄與 GitHub Pages。

## v008 發布 · 批次 257（2026-12-21）

- 來源為共通規範對話 01a28f08 的個別實作授權與追加需求。基準為 main、origin/main 的 v007（57eba1c），使用者確認 v008 Git、GitHub Pages 發布及移除 HiveMQ 備援。沿用預覽號，發布工具自動從 57eba1c 封存 v007。產品目錄現為 typing-test-zh，未改其他 App 或共用規範原文。保留獨立 Git，優先使用桌機與實體鍵盤。原「固定繁中」決定已由本次繁簡需求取代。全螢幕裁切和其他設計不在這批。
- R007、R008、R030 r1。v005 起發布工具只寫首頁，原中文檔名停在 v004。現在首頁為來源，Ctrl+S、⌘S、問號下載同一版乾淨 HTML，另有含題庫匯出。使用中頁面預取並驗版，失敗不交付不同版本。更新與下載各自附說明。瀏覽器自動、獨立安裝版手動更新，兩種快取分開。單檔含本機詞庫、轉換、授權和同機分頁，不含統計、更新、MQTT 或歷史清單。不依賴原資料夾或快取。
- R013、R014、R009 r1。介面選自動、繁中或簡中，網址僅當次優先。手選變更移除當次 lang，自動清除手選。首選不支援則英文名稱，不看次選。18 語名稱用於分頁、安裝和歷史連結，非中文名稱沿用繁中操作。歷史介面跟隨繁簡，舊版功能維持當時範圍。開啟時才載入索引，前三版、展開全部、固定版本與隔離不變。history/ 完全未改。發布工具已改為要求提交的預覽號及兩份交付檔一致，先檢驗才依原流程保存前版。未執行發布流程。
- 使用者追加題文字形與各自語料。原繁體 24 領域詞庫和詞序降權抽樣保留，簡體 simplified.js 採獨立 24 組搭配、11 種句型、238 個 jieba 詞條原始權重。詞槽依原值、平方根或均勻分布抽樣，池中候選尚未用盡前不重複。情境、目的和搭配為自行撰寫，句型與主題不當作語料統計。兩邊詞彙規模不同。介面切換不重抽，換題文字形才換詞庫。自訂文章預設保留原文，選簡繁只轉換練習副本。多人沿用房主題文。輸入保留原字，組字保護與前綴最小編輯距離計分保留。沿用原 localStorage，另分開保存 interface、script、custom-script 偏好。
- R021、R028 r1。原 MIT 保留 peterkuo，新增部分用 TaiOne 純文字署名及臺灣寄語。詳見 [RIGHTS](RIGHTS.md) 與 [第三方授權](../THIRD_PARTY_LICENSES.md)。已移除 HiveMQ 備援。保留 EMQX 公開通道與同機分頁，請勿傳敏感內容。未核對實際跨網連線。原詞庫與名稱見初版 90850ac，原始素材來源與名稱權利仍待獨立確認。

## 操作與現況

1. 在本專案根目錄查 Git 與相鄰共用庫收件匣，取得本輪授權及鎖之後再編輯。修改名稱先對照 tools/directory-names.json，再執行 node tools/home.mjs。每次預覽先跑 node tools/prepare-preview.mjs，即使重跑仍為同一版。產出 typingTest.html 及中打測速_防背題.html，兩者必須相同。
2. 執行 node tools/prepare-preview.mjs --check、node --test、node tools/browser-check.cjs。最後一項需要 Edge 及可由 Node 解析的 Playwright。詳見 [README](../README.md)。清單入口為 /typing-test-zh/，正式站 https://peterkuo.github.io/typing-test-zh/ 。複驗 #346 發現共用 Local 可能拒絕舊檔名 typingTest.html，影響下載與快取。獨立站與 Pages 須分開核對。部署狀態以 GitHub Pages 和共用驗收紀錄為準。
3. 本機通過 8 項 Node 測試。移除備援後，以 Edge 159 攔截 WebSocket，確認兩頁只嘗試 EMQX，斷線時同機 2 人可入房。另逐項對照 jieba 原檔的 238 個數值，核對繁體原有詞庫、pickWeighted、align、overlayFeedback。兩份交付檔一致，首頁、下載、轉換程式、詞庫、歷史選單和快取腳本的預覽回應皆為 HTTP 200 並符合檔案。
4. Windows Edge 159 隔離設定檔通過鍵盤與問號下載內容比對、測驗中下載、空白與私人匯出隔離、離線 file 首次開啟及重載、再匯出、同機兩分頁入房、無 HTTP、組字事件與退格、繁簡切換與字形判分。7 字錯 1 字為 85.7%，修正為 100%。驗 18 語名稱、中文地區與字體、手選、自動、歷史前三版與展開、另開及下載。用隔離伺服器模擬新版，確認安裝版手動升級前後、同時開啟瀏覽器、各版下載及離線重開。無 Service Worker 模式、桌面與 360–1366 px 多種直橫向寬度的頁首與說明無橫向溢出。
5. 上述為本機自動化及模擬。尚待 macOS 實體 ⌘S、原生注音及拼音候選、iPhone、iPad、Android 手機與平板實機安裝、觸控和更新。後續發布仍須另行授權。
