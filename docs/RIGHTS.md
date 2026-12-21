# typing-test-zh 服務與授權紀錄

## 瀏覽統計（2026-12-20）

正式站以 [GoatCounter 計數端點](https://www.goatcounter.com/help/pixel) 統計連線瀏覽。未散布第三方統計程式。固定路徑和標題，排除網址參數、操作與輸入。服務會處理 IP 與瀏覽器資訊以辨識工作階段。見[隱私說明](https://www.goatcounter.com/help/privacy)和[使用條款](https://www.goatcounter.com/help/terms)。公開說明見 README，下載版不啟用。

## 原有素材

繁體題庫、句型與字速練習室名稱可追溯至本專案 90850ac 的 index.html，原專案在 f511506 加入 MIT。保留原名與授權，本次未引進外部繁體題文。早期素材的上游來源與名稱權利仍未獨立確認。

## v008（2026-12-21）

- 自有程式與文件沿用根目錄 MIT。保留 f511506 起的 peterkuo 2026 聲明。TaiOne 只用於本次新增內容的純文字署名，不取代原權利人。介面沿用專案 CSS、系統字型、文字及自行繪製的車輛 SVG，未打包字型檔。使用者文章不授予本專案 MIT，只有主動匯出題庫才包含原稿。
- [opencc-js 1.4.2](https://registry.npmjs.org/opencc-js/-/opencc-js-1.4.2.tgz) 的 dist/umd/full.js 原樣置於 opencc.js，已核對 npm SHA-512。程式 MIT（The nk2028 Project），內含 opencc-data 衍生字典 Apache-2.0。見[上游聲明](https://github.com/nk2028/opencc-js/blob/main/THIRD_PARTY_LICENSES.md)。只用於介面、練習用文章副本與弱點查字。多義字、地區詞及姓名可能轉換不準，預設保留自訂原稿。打字輸入與計分不經字形轉換。
- [jieba dict.txt](https://github.com/fxsjy/jieba/blob/67fa2e36e72f69d9134b8a1037b83fbb070b9775/jieba/dict.txt) 取自固定提交，原檔 SHA-256 為 `7197c3211ddd98962b036cdf40324d1ea2bfaa12bd028e68faa70111a88e12a8`。[MIT 聲明](https://github.com/fxsjy/jieba/blob/67fa2e36e72f69d9134b8a1037b83fbb070b9775/LICENSE) 歸 Sun Junyi。simplified.js 自行編寫簡體搭配、情境和句型，只擷取上述詞典內 238 個詞及第二欄整數供可替換詞槽抽樣。未打包 jieba 程式、完整詞典或第三方文章。這是分詞字典權重，原始語料的地區、年代及代表性未獨立確認，不能解讀為全體中文使用者的實際比例。
- 以上 MIT 與 Apache-2.0 允許依原條款商用及再散布。保留原文、免責、著作權和上游聲明於 THIRD_PARTY_LICENSES.md，首頁與單檔的「？」皆附全文。字典和轉換程式只在本機執行，無遠端 API。
- 線上多人對戰只連線至 EMQX 公開 MQTT 服務，會傳送房號、暱稱、比賽題文及進度。房號不提供保密性。已在進房前提醒，不應使用私人資料。單檔移除外部連線與統計。[EMQX 公開服務](https://www.emqx.com/en/mqtt/public-mqtt5-broker) 明示所有訊息可被其他使用者讀取。[HiveMQ 公開備援的 Warning 條款](https://www.mqtt-dashboard.com/) 明示不得用於正式產品、開發或驗收環境。依使用者確認，v008 已移除此備援。主站中斷時只保留同機分頁同步。對戰回歸使用模擬斷線，不傳送真實測試資料。
