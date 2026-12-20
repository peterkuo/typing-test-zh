# 字速練習室｜中打測速（防背題版）

[所有 App](https://peterkuo.github.io/webApps/)

瀏覽器每次開啟或重載都會自動查版，有新版才更新。主畫面安裝版使用獨立快取，只有在 **？ → 檢查更新並安裝** 才會下載新版。下次開啟時生效，測驗不會中斷。另存的 HTML 不會自行更新。

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

線上直接開啟：**https://peterkuo.github.io/typing-test-zh/**

單檔離線即可使用的繁體中文打字測速工具，主打**動態語法短句防背題**、**最小編輯距離計分（錯一字不連鎖判錯）**與**零伺服器多人即時對戰**。本專案採 **MIT 授權，非常歡迎 Fork、二創與各種魔改！**

## 瀏覽統計

正式站連線時使用 [GoatCounter](https://www.goatcounter.com/help/privacy) 統計瀏覽，僅使用固定路徑 /typing-test-zh/、固定標題與隨機防快取值。統計不包含網址參數、房號、文章、輸入或操作。本機預覽、離線啟動與下載檔不計數。

## 主要特色

- **防背題動態組句**：內建 24 大生活、職場與大學程度閱讀領域（涵蓋近 2,000 個常用繁體漢字、5,400+ 種自然動賓搭配與 11 種句型），依 Zipf 詞頻即時組句，兼顧注音輸入法上下文自動選字，沒有固定題庫可背。
- **公平逐字對齊計分**：採用最小編輯距離序列對齊，改善傳統測速軟體「漏打或多打一字，後面整段全部錯位判錯」的問題；注音組字中暫不判錯。
- **彈性測驗與護眼體驗**：支援 1／3／5／10 分鐘測驗、開始即自動全螢幕零捲動排版、測驗中即時切換忽略標點符號、字級調整（16–32px）與明亮／護眼／深色三種主題。
- **常錯字弱點分析**：自動累計最常打錯與漏打的字元，並可一鍵生成「弱點加強篇」。
- **零伺服器多人即時對戰**：房主開房分享 6 碼房號或 `?room=` 連結，全體 3-2-1 同步起跑、頂端即時字數排序與賽後頒獎台（支援跨裝置連線與同機離線分頁）。
- **自訂文章支援**：支援匯入 `.txt`／`.md`（自動清除 Markdown 語法符號）與匯出含題庫的單檔 HTML。

## 離線使用

直接下載 [中打測速_防背題.html](./中打測速_防背題.html)（或 [index.html](./index.html)），用任意現代瀏覽器開啟即可離線使用，不需安裝任何軟體。

## 歡迎魔改（附 AI 接手文件）

本專案刻意維持**單檔零建置（HTML + CSS + Vanilla JS）**架構，沒有複雜的套件依賴，改完存檔重新整理就能看到效果：

- 想直接交給 AI（Antigravity、Claude Code、Codex、Cursor 等）幫你加功能或改版？我們已經寫好完整的架構與修改規範文件：**[AGENTS.md](./AGENTS.md)**，AI 讀完就能快速安全上手。
- 若你 Fork 到自己的 GitHub Pages，記得把頁面底部的 GoatCounter 統計代碼換成自己的或直接刪除。

## 授權

本專案採用 [MIT License](./LICENSE) 釋出，自由使用、修改與再散布皆歡迎。

## Home Screen names

The test remains in Traditional Chinese. The suggested Home Screen name uses the lang query parameter, then the browser’s preferred language, with English as fallback. After editing `homeNames` in `index.html` or the base manifest, run `node tools/home.mjs` to refresh the 18 static manifests. Keep both HTML copies identical.

## Version history

Open Help (?) and expand **Version history** while online to open a previous release in a new tab or download its standalone HTML. The three latest older releases appear first. Saved settings stay separate. Archived copies support individual offline practice. Online sessions are unavailable. Older builds are fixed and do not get updates. For a confirmed release, run `node tools/publish.mjs` on a clean main branch after verifying the previous deployment. The publisher archives that release before incrementing the version. See [handoff](docs/HANDOFF.md).
