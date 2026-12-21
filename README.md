# Chinese typing test · 字速練習室

[Open the typing test](https://peterkuo.github.io/typing-test-zh/) · [All apps](https://peterkuo.github.io/webApps/) · [Download the blank offline HTML](./typingTest.html)

Practice Chinese typing on a computer with a physical keyboard and a Chinese input method. Choose the interface language and the writing system for the passage separately. Start a timed test and type the displayed characters. Unconfirmed composition is excluded. A different character counts as an error even if it is a traditional or simplified counterpart.

- **Interface** supports Traditional and Simplified Chinese. For the tab and installation name, a supported `?lang=` value overrides the saved selection for this visit only. Otherwise the first browser language is used in automatic mode, with English as the fallback. There are 18 names. Non-Chinese names use the Traditional Chinese interface. Choosing Auto clears the saved preference.
- **Test layout** keeps the statistics, race standings and controls in view. Wide screens show the passage and input side by side. On small phones the passage sits above the input, with two rows of controls. The theme and full-screen icons have accessible labels.
- **Auto-follow** keeps the caret and the highlighted prompt near the third visible line in each pane, even while correcting earlier text. Short panes use the last full line available. Turn off Auto-follow to scroll freely.
- **Passages** default to Traditional Chinese. Each scene lasts two to four sentences. The two banks cover 45 topics each. Traditional Chinese uses McBopomofo counts and Simplified Chinese uses jieba weights. Missed-character practice keeps each scene together. Custom texts default to their original spelling. Conversion affects the displayed practice copy only. Check ambiguous words before testing.
- **Download** saves a blank copy of the running version via Ctrl+S, ⌘S or Help (?). The separate article export includes your custom texts. Share that file only if you intend to share the articles. Neither export includes your practice history. Open the single file locally without a server. It does not update or contact online services.
- **Updates** are automatic when a browser tab opens online. In Safari on iPhone or iPad, use Share → Add to Home Screen. On Android phones and tablets, use the Chrome menu → Install app or Add to Home screen. In standalone mode use Help → Check for updates and install, then reopen. Downloading a file leaves the installed version unchanged. A physical keyboard is recommended.
- **Privacy** settings, articles and scores are stored in the browser. Online multiplayer sends the room code, nickname, race text and progress through the [EMQX public MQTT broker](https://www.emqx.com/en/mqtt/public-mqtt5-broker). Anyone may read these messages. Do not share private information. If the broker is unavailable, only tabs in the same browser can communicate. The standalone file supports local tabs where BroadcastChannel is available. The public site counts online views via GoatCounter without room codes or user input.

I write under the pen name TaiOne, which sounds like Taiwan. I hope you enjoy these little tools and grow a little fonder of Taiwan, too.

## 字速練習室｜中打測速（防背題版）

[所有 App](https://peterkuo.github.io/webApps/)

「介面語言」可選自動偵測、繁體中文或简体中文。「題文字形」獨立保存，預設繁體。選簡體會換用簡體詞庫與詞頻，輸入仍依題文逐字計分。自訂文章預設保留原文，也可選繁體或簡體練習，原稿不變。

## 瀏覽統計

正式站連線時使用 [GoatCounter](https://www.goatcounter.com/help/privacy) 統計瀏覽，僅使用固定路徑 /typing-test-zh/、固定標題與隨機防快取值。統計不包含網址參數、房號、文章、輸入或操作。本機預覽、離線啟動與下載檔不計數。

## 主要特色

- **繁簡防背題**。每 2～4 句講同一件事。五類各九個主題，選擇題文字形也會切換用詞和詞頻。繁體採小麥注音，簡體採 jieba。兩邊各有一萬多組可用動賓搭配。校稿、聽寫等情境也會引用詞語，連同這些詞，各有超過 3,500 個不同漢字可練。達到目標字數仍會完成當前情境。弱點加強優先選含常錯字的完整段落。
- **公平逐字對齊計分**：採用最小編輯距離序列對齊，改善傳統測速軟體「漏打或多打一字，後面整段全部錯位判錯」的問題；注音組字中暫不判錯。
- **彈性測驗與護眼體驗**：支援 1／3／5／10 分鐘測驗、開始即自動全螢幕零捲動排版、測驗中即時切換忽略標點符號、字級調整（16–32px）與明亮／護眼／深色三種主題。
- **常錯字弱點分析**：自動累計最常打錯與漏打的字元，並可一鍵生成「弱點加強篇」。
- **多人即時對戰**：房主開房分享 6 碼房號或 `?room=` 連結，全體 3-2-1 同步起跑、頂端即時字數排序與賽後頒獎台（支援跨裝置連線與同機離線分頁）。
- **自訂文章支援**：支援匯入 `.txt`／`.md`（自動清除 Markdown 語法符號）與匯出含題庫的單檔 HTML。

測驗中，寬畫面左右對照，手機直向上方看題、下方輸入。窄畫面控制列排成兩行，主題與全螢幕使用圖示。開啟自動跟隨後，游標和原文綠框盡量維持第三行，空間不足時往上調整。

## 離線使用

在計時頁按 Ctrl+S、⌘S 或「？」→「下載離線版 HTML」取得空白單檔。[原中文檔名](./中打測速_防背題.html)也提供相同內容。「下載含題庫的 HTML」會打包自訂文章，分享前請核對內容。下載檔不自動更新。如需新版，先在網站或安裝版更新後重新下載。

## Development

No runtime installation is required. Use Node.js 24 from the repository root. Before previewing changes, verify that the local tracking branch matches the intended published release. Preparation reuses the next preview number throughout the edit cycle.

```sh
node tools/prepare-preview.mjs
node tools/prepare-preview.mjs --check
node --test
python -m http.server 8080 --bind 127.0.0.1
```

Open [the local preview](http://127.0.0.1:8080/). Run `node tools/home.mjs` before preparation when changing the names or base manifest. See [AGENTS.md](AGENTS.md) for the two generated offline paths. With Playwright available to Node and Microsoft Edge installed, `node tools/browser-check.cjs` runs the optional browser suite with a temporary profile and a loopback-only test site. It simulates the macOS modifier, composition events and standalone mode.

## Version history

Help → Version history lists the three most recent older releases first. Expand the list to open or download a fixed copy. Previous releases keep separate settings. For an explicitly approved publication, verify the last deployment, then use `node tools/publish.mjs` on a clean main branch with the verified preview already committed. It checks the preview and preserves the previous release. See [handoff](docs/HANDOFF.md).

## License

Original code and documentation are under the [MIT License](LICENSE). [Third-party notices](THIRD_PARTY_LICENSES.md) cover opencc-js, its data, and selected jieba frequency entries. See [sources and limits](docs/RIGHTS.md). Imported text belongs to its respective rights holders.

作者筆名 TaiOne，諧音「臺灣」。希望你喜歡這些小工具，也因此多喜歡臺灣一點。
