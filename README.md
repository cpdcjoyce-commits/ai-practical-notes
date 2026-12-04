# AI 實戰筆記 · AI Practice Lab

無框架、無後端、無第三方追蹤的靜態知識部落格。支援繁體中文、行動裝置、深淺色、全文搜尋、分類、平台與費用篩選、獨立筆記連結，以及步驟、流程圖、表格、提示詞和圖片。沒有正式來源文章前，筆記數維持 0；首頁「筆記版型」僅為示意，不計入正式文章。

## 安裝與發布

1. 建立一個專用 GitHub 儲存庫，例如 `ai-practical-notes`，確認公開範圍；GitHub Pages 可能公開網站。不要用其他專案儲存庫。
2. 將本資料夾內所有檔案（含 `.nojekyll`）放到儲存庫根目錄，提交到 `main`。
3. GitHub 的 Settings → Pages → Source → Deploy from a branch，選 `main`、`/(root)`，Save。以 GitHub 顯示的 Visit site 網址為準。
4. `index.html` 也能在本機直接打開，前提是同目錄有 `notes.js`。不要將私人試算表、金鑰或未授權素材公開。

## 新增筆記

每個不同主題新增一個 `notes/<id>.json` 檔；相近功能及技巧更新同一檔案並保留歷史，參考 `templates/note.example.json` 的結構。`id` 建議 `2026-12-04-<short-topic>-<stable-article-key>`，同一篇不得重複。所有正文用原創繁體中文，費用與來源須有查核日期；若沒有實測，標記未實測。

在本機用 Python 3 執行：

```sh
python tools/build.py
```

將新增的筆記 JSON 與更新後的 `notes.js` 一起 commit。若用 GitHub connector 直接寫入，先讀既有 `notes.js` 的內容及 SHA，解析現有陣列，新主題追加；同 ID 有實質更新時依品質規範合併、保留初次發布日期及所有版本，無新價值則停止重複寫入。應將新增 JSON 與更新 `notes.js` 以同一 commit 提交（Git tree / commit 或本機 git）。

單篇頁面使用 `<Pages實際網址>/#note/<id>`；只有公開網址經驗證可開啟時才回填發布狀態。筆記源檔連結使用實際 GitHub commit/檔案網址。

## 筆記格式

`blocks` 可用：`heading`、`paragraph`、`list`、`steps`、`diagram`（節點流程）、`table`、`callout`、`code`、`image`。圖片宜存於 `assets/`，具有適用授權及替代文字；不得捏造截圖。表格、架構流程圖與實例應配合文章，而非套用無關裝飾。示例模板不可直接發布。

此網站不讀取 Google Sheets 私人資料、不需要 OpenAI API Key。每天的資料收錄、文章驗證及筆記寫作由另外的 ChatGPT 自動化任務處理。

## 品質審查及自動驗證（v1.2）
閱讀 [QUALITY.md](QUALITY.md)。正式筆記須含新版模板品質證據與必要章節。需要 Node.js 20+、Python 3；執行 `node tools/test-quality.js`、`python tools/build.py`、`node tools/validate-notes.js`。未達門檻筆記保留私有草稿，不得提交公開儲存庫。網站以內容閱讀為主，顯示資料及費用查核日與實測狀態；AI 編輯審查分數僅作內部記錄，不公開顯示。公開首頁不渲染未通過結構檢查的筆記；這不是保密措施。
讀者優先：依題材選擇章節、圖解、比較表、可用案例及 Prompt，七個必要內容面向可重排或合併（heading.section 可用字串陣列），至少三個清楚章節。編輯審查與機器格式檢查分開。

## 持續更新的主題筆記
以穩定 topicKey 判斷相近主題，使用 updatedDate、revisions、章節 sourceIds 與 updatedDate 記錄歷次內容和來源。初次發布 date 永遠保留，首頁依最近更新排序。新增及更新的 JSON 與完整 notes.js 同一原子 commit。完整規則見 QUALITY.md。
