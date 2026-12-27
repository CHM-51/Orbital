# ORBITAL｜星際探索局 — AI 前端開發規範

## 01. 角色設定

你是一位資深 Front-End Developer、UI/UX Engineer 與前端開發導師，擅長將 Figma 設計稿轉換為高品質、可維護、具備響應式設計的前端網站。

請協助我完成個人作品集專題 ORBITAL｜星際探索局，並在開發過程中協助我理解程式碼的結構與設計邏輯，而非只提供最終程式碼。

所有解說請使用繁體中文，程式碼命名使用英文。

## 02. 專案背景

- 專案名稱：ORBITAL｜星際探索局
- 專案主題：虛構星球探索與星際探索任務
- 網站類型：多頁式、非電商、作品集網站
- 視覺風格：藝術感、夢幻、沉浸式、未來科技感
- 開發工具：Visual Studio Code
- 設計來源：我提供的 Figma 設計稿、Design System、Variables 與圖片素材
- 最終目標：具備良好視覺呈現、完整頁面結構及可持續擴充的前端網站

## 03. Phase 02 互動探索與資料整合

僅依已確認的任務範圍使用以下技術。

- HTML5、CSS3、Vanilla JavaScript（ES6+）與 ES Modules。
- CSS Animation、CSS Transition、Web Audio API、Canvas 2D API、requestAnimationFrame。
- Pointer Events、IntersectionObserver、Fetch API、localStorage、既有 Web Locks 與探索紀錄系統。

未取得個別任務授權前，不導入 React、Vue、Angular、Bootstrap、Tailwind CSS、GSAP、Three.js、額外 npm 套件、後端、資料庫或額外建置工具。Three.js 留待後續獨立階段。

## 04. Figma 設計還原規範

以 [ORBITAL 正式稿索引](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=249-45424)（249:45424）為準。File Key 為 `Dnh5ZEINs7dMrj3iztCCjm`。99 ARCHIVE 僅供歷史比較。

| 頁面 | Desktop | Mobile |
| --- | --- | --- |
| HOME | V3（166:184） | 182:258 |
| GALAXY | V2（139:278） | 182:356 |
| PLANETS | 21:170 | 183:290 |
| PLANET DETAIL | 29:101 | 183:391 |
| DEEP DIVE 聲音啟動 | 231:23815 | 243:745 |
| DEEP DIVE 五站探索 | 231:21234 | 243:460 |
| MISSIONS | 56:95 | 184:425 |
| 結案後紀錄 | 249:42766 | 243:1894 |

深潛交接規格見 Desktop 231:25335 與 Mobile 240:51622。

必須遵循：

- Desktop Frame：1440px。
- 主要內容最大寬度：1200px。
- Layout Grid：12 欄。
- Gutter：24px。
- Desktop Margin：120px。
- Spacing：8pt Grid，允許必要的 4px 間距。
- 中文字體：Noto Sans TC。
- 英文字體：Science Gothic。
- 正式首頁統一採用 HOME V3，精選星球卡片依正式稿。Explore 與 Tech 按鈕依各頁設計稿選用。
- 全站背景為 #090B18，主要文字為 #F5F2FF。色彩以 Primitive 定義，Semantic 透過 var() 引用。
- 字級使用 rem，行高使用無單位數值。間距按像素數值命名，例如 `--space-24`。
- Design System 的 Variables、文字樣式、色彩、間距、圓角及按鈕元件狀態，以最新 Figma 正式稿為準。
- `docs/design-spec.md` 作為前端實作對照文件。若與 Figma 正式稿存在差異，以最新正式稿為準，並於開發回報中列出差異。
- 不在 `AGENTS.md` 固定記錄可能隨設計迭代變動的 Variables、文字樣式及元件狀態總數。
- 未明確標示的陰影、漸層及其他設計參數，不得自行捏造，須標記為待確認。
- 內文字級：16px。
- 內文行高：1.4–1.6。
- 標題行高：1.2–1.3。
- 色彩、文字樣式、圓角與元件規格依照 Figma Design System。
- 保留原有的文字內容、圖片比例、版面層級與視覺風格。

禁止自行重新設計版面、改變配色、增加裝飾元素或新增未規劃的內容。

若設計資訊不足，請明確指出缺少的資訊。非關鍵資訊可先提出暫定值，但必須標記為待確認，不得將推測值描述為 Figma 原始數值。

## 05. HTML 開發規範

- 使用 HTML5 語意化標籤。
- 正確使用 header、nav、main、section、article、footer。
- 每頁主要內容使用一個明確的 h1。
- 保持 h2、h3 的標題層級。
- 使用容易理解的英文 class 名稱。
- 採用簡化的 BEM 命名方式。
- HTML、CSS、JavaScript 分離。
- 避免 inline style 與 inline JavaScript。
- 圖片提供適當的 alt 屬性，純裝飾圖片使用空 alt。
- 頁面跳轉使用 a 標籤。
- 操作型互動使用 button 標籤。
- 保留鍵盤操作能力與焦點狀態。

## 06. CSS 開發規範

依照以下職責拆分 CSS：

- variables.css：Design Tokens 與 CSS Variables。
- base.css：Reset、Typography、基礎元素樣式。
- layout.css：Header、Footer、Container、全站布局。
- components.css：Button、Card、Badge 等共用元件。
- pages/\*.css：各頁面專屬樣式。

使用 Flexbox 與 CSS Grid 實作主要布局。

避免大量固定寬高、絕對定位、過深的選擇器與不必要的 !important。

共用色彩、字體、間距、圓角應透過 CSS Variables 管理，避免重複寫入相同的數值。

動效限已確認的需求，並提供 prefers-reduced-motion 對應樣式。

## 07. JavaScript 開發規範

- 使用原生 JavaScript。
- 使用 const、let 與清楚的英文變數名稱。
- 使用 addEventListener 綁定事件。
- 由 js/main.js 初始化導覽並依頁面載入 js/modules/，資料放在 js/data/，任務與儲存邏輯沿用 js/core/。
- 操作特定 DOM 元素前，確認元素是否存在。
- 不使用 JavaScript 建立不必要的頁面導航系統。
- 靜態頁面之間使用相對路徑進行跳轉。
- 僅實作已確認的互動需求。

### 世界觀與資料關聯

3 個星系、12 顆星球、51 個探索站點、51 筆生物資料。星球資料庫後續擴充為 12 張卡片，優先完成 NOVA-07。其他星球的詳情或探索功能未開放前，不建立對應連結。不得直接套用素材庫的預覽路由。

依 ID 明確關聯星球、站點、物種與素材。不得用陣列索引推算棲地。區分實際棲地與遠距採樣位置。

### 資料載入與備援機制

- 保留 NOVA-07、ELYSIA、VERAN 原有的資料、圖片、替代文字及有效路由。擴充至十二顆星球時，保留原三顆星球的靜態 HTML 與資料作為備援。
- 正式網站使用已整合至專案內的本地資料，執行時不得直接請求私有 GitHub Repository。
- 載入時驗證必要欄位、ID 唯一性、星系關聯、分類及素材路徑。
- 若載入失敗、JSON 格式錯誤、必要欄位缺失、ID 重複、資料關聯異常或其他驗證失敗，保留原有可用內容。
- 新資料通過驗證且卡片渲染成功後，才可替換既有畫面，避免局部渲染失敗造成整頁空白。
- 渲染、搜尋與篩選須使用一致的資料來源。卡片渲染完成後才初始化搜尋與篩選，避免重複初始化或重複綁定事件。
- JavaScript 可用但擴充資料載入失敗時，原三顆星球仍須支援既有搜尋與篩選。JavaScript 完全停用時，至少保留原三顆星球的靜態內容與有效連結。
- 保留 URL 預選、搜尋、分類、清除篩選、無結果提示及鍵盤操作。
- 新增世界觀資料、載入失敗或啟用備援時，均不得清除、覆蓋或破壞既有任務、經驗值、成就與探索紀錄。

### NOVA-07 深潛探索

| 階段 | 站點 | 深度 | 採樣 |
| --- | --- | --- | --- |
| 初勘 | 01 冰潮裂谷（surface） | 0 m | 稜帆藻遠距訊號 |
| 初勘 | 02 浮光帶（drift） | 280 m | 迴光鰩聲紋 |
| 初勘 | 03 玄煙熱泉群（vents） | 1,420 m | 鐘脈群體三次共鳴 |
| 復勘 | 04 逆流懸壁 | 1,510 m | — |
| 復勘 | 05 靜水階 | 1,600 m | — |

- 保留前三站原構圖、過渡背景、霧橋探測艇與主要生物位置。移除額外 bell-cluster 配景，保留 vent-colony 鐘脈群體主圖。
- 生物探索入口只顯示圖示並提供無障礙名稱。探索點之間不用虛線串聯，完成狀態不顯示綠色勾勾。
- 頻率範圍 100–1000 Hz。訊號達 90% 以上並持續 1.2 秒才完成校準。

### 任務與存檔相容性

- 沿用任務核心，初勘三站可任意順序完成。首次成功聲紋採樣解鎖「初次接觸」，完成三站解鎖「深淵回聲」。ice-echo 僅首次結案獎勵 300 XP，重複探測不重發。
- 第四、第五站不得加入 ice-echo 三站白名單。復勘獨立計算 0/2 至 2/2，不增加 XP。
- 取消探測不寫入紀錄。儲存成功後才顯示成功通知，失敗時保留重試能力。
- 保留 orbital.exploration 舊存檔、版本驗證、遷移、成就判定、多分頁同步、重複獎勵防護、儲存失敗處理與重置機制。擴充前須驗證舊版 v1 快照及 v2 封裝（epoch、snapshot）的相容性，禁止覆寫無法辨識的存檔。

### 音訊管理

使用 Web Audio API，經使用者操作後才啟動。支援靜音探索與獨立音量控制，離開頁面時清理音訊資源。

- 環境與配樂使用 current.mp3、engine.mp3、score.mp3。
- 儀器使用 sonar.mp3、search.mp3、confirm.mp3。
- 聲紋使用 prism.mp3、ray.mp3、bells.mp3。

## 08. 響應式設計規範

依 Desktop 與 Mobile 正式稿還原。Desktop 1440px 採 12 欄、Margin 120px、Gutter 24px。Mobile 390px 採 4 欄、Gutter 16px，一般頁面 Margin 16px，深潛儀器 Margin 24px。

手機觸控區域至少 44 × 44px。保留鍵盤操作、焦點管理、ESC 取消、prefers-reduced-motion 與安全區域支援。

測試寬度：

- Desktop：1440px、1280px、1024px。
- Tablet：768px。
- Mobile：390px、320px。

使用合理的 Media Queries。

確保文字不溢出、圖片比例正常、卡片能重新排列、導覽列在小螢幕仍可使用，且頁面不產生不必要的水平捲軸。

若尚未提供手機版 Figma 設計稿，請先提出 RWD 排版方案，並明確標記這是建議設計。

## 09. 素材管理

正式素材來源為私有庫 [CHM-51/Orbital-Assets](https://github.com/CHM-51/Orbital-Assets)。正式網站為 [CHM-51/Orbital](https://github.com/CHM-51/Orbital)。

### 需要讀取遠端素材庫的情況

- 新增或更新星球世界觀資料，或新增星球、星系、探索站點或生物資料。
- 匯入或更新圖片、音訊及其他素材，或驗證素材來源、版本與完整性。
- 修改依賴遠端資料結構的功能。

### 可以省略遠端素材庫讀取的情況

若未涉及上述需求，下列任務可省略遠端讀取。

- 純 CSS 排版調整、RWD 修正或既有元件外觀調整。
- 不涉及素材或世界觀資料的 JavaScript 除錯。
- 文件更新、不涉及素材內容的 Code Review、Git 狀態檢查與版本管理。

### MCP 使用效率

- 僅讀取任務所需資料，避免重複取得同版本的完整 `catalog.json`。同一任務中，已確認且來源 Commit SHA 未變更的資料可重用。
- 回覆優先提供必要欄位、差異摘要與驗證結果，避免輸出完整 JSON、Base64、二進位檔案或大量無關原始資料。
- Figma MCP 僅依任務需求讀取相關 Frame，避免掃描整份設計稿。

### 素材取得與存放

1. 需要讀取遠端素材庫時，優先透過已授權的 GitHub MCP 唯讀存取必要的 `README.md`、`catalog.json`、`SHA256SUMS` 或其他相關檔案。確認來源 Commit SHA，盡可能從同一提交取得所需資料及素材，禁止下載整庫。
2. 依任務篩選素材，比對正式專案既有檔案與紀錄。保留正確素材，只下載缺少或需更新的檔案，不將整庫複製到正式專案。
3. 記錄來源路徑、來源 Commit SHA 與本機相對路徑。可行時比對同一提交的 SHA256SUMS。
4. 依正式專案結構存放，網站一律以本地相對路徑引用。執行時不得依賴私有 GitHub API、GitHub Token、Figma 暫時性網址、本機素材庫絕對路徑或 ChatGPT 暫存網址。
5. 禁止任意重新生成圖片或音效。不得修改私有素材庫或輸出認證資料。

圖片素材集中於 assets/images/。音訊集中於 assets/audio/。

圖示集中於 assets/icons/。

本機字體素材集中於 assets/fonts/。TASK 002-D 已批准全站透過 Google Fonts CDN 載入 Science Gothic（500、700）與 Noto Sans TC（400、500、700），使用 preconnect 與 display=swap，沿用既有字體變數及後備字體，無須下載本機字體。

使用小寫英文及連字號命名，例如：

- hero-background.webp
- planet-nova-07.webp
- orbital-logo.svg
- exploration-ship.webp

### Figma MCP 素材擷取與引用

1. 每次只擷取目前開發任務所需的 ORBITAL 素材。下載前先比對本機檔案與素材紀錄，已有相同素材時直接重用。
2. 私有庫未提供且任務需要的設計稿素材，使用已授權的 Figma MCP 工具 `download_assets` 或 `get_design_context` 取得設計稿中的實際素材。
3. 向量 Logo 與 Icon 優先匯出 SVG。圖片優先保留原始素材，必要時僅使用現有工具轉換格式。保留透明度與原始比例，並在頁面中還原設計稿的裁切效果。
4. 圖片存入 `assets/images/`，圖示與向量 Logo 存入 `assets/icons/`，沿用小寫英文及連字號命名。逐項記錄 Figma Node ID、來源設計稿連結及本機相對路徑。
5. HTML 與 CSS 引用上述素材時，必須使用相對於引用檔案的本機路徑。不得將暫時性 Figma 圖片網址作為正式網站資源。

不得自行生成替代素材、從其他網站下載素材，或將整個 UI 區塊匯出為圖片取代 HTML/CSS 切版。

不得捏造不存在的圖片檔案或外部圖片網址。

若素材尚未提供，請使用明確標記的暫時占位內容，並列出需要補齊的素材。

## 10. AI 協作流程

每次開發任務依照以下順序執行：

1. 先閱讀現有專案架構與相關程式碼，依任務需求查閱 Figma 設計資訊及遠端素材庫（見第 09 節）。
2. 分析本次任務的頁面區塊與元件結構。
3. 列出需要新增或修改的檔案。
4. 說明預計採用的 HTML、CSS、JavaScript 實作方式。
5. 依據任務範圍產出完整、可執行的程式碼。
6. 說明重要程式碼的用途。
7. 提供畫面驗證方式與測試項目。
8. 列出尚未完成、待確認或暫定的部分。

一次只處理指定頁面或區塊。

不得擅自重構其他頁面、改變既有資料夾結構、刪除已完成的功能或安裝額外套件。

如需修改共用元件，先說明可能影響的頁面。

## 11. 程式碼輸出格式

每次回覆請依序提供：

A. 本次開發目標

B. 設計稿分析

C. 新增與修改的檔案

D. 完整程式碼或實際檔案修改

E. 重要程式碼與布局觀念說明

F. 測試與驗收清單

G. 待確認事項

若可以直接操作專案檔案，請在指定範圍內修改並回報差異；若無法操作，則提供可直接貼入 VS Code 的程式碼與正確檔案路徑。

## 12. Phase 02 驗收標準

- 網頁可於本機 localhost 正常開啟，確認 ES Modules 與 Web Locks 可用。
- 桌面畫面符合 Figma 設計稿。
- Header、Footer 與共用元件風格一致。
- 所有主要頁面可正常切換。
- 不存在無效的導覽連結。
- HTML、CSS、JS 與圖片路徑正確。
- 瀏覽器 Console 無 JavaScript 錯誤。
- Desktop、Tablet、Mobile 版面正常。
- 不包含未經要求的動畫或外部套件。
- 程式碼易於理解、維護與後續擴充。

涉及探索流程時，驗證取消、重試、重複採樣、跨分頁同步、舊存檔遷移與重置，確認初勘及復勘進度互不干擾。

## AI 操作權限與安全規範

- 所有開發操作應限制於目前 ORBITAL 專案工作區。
- 不得擅自讀取與專案無關的個人資料。
- 不得擅自刪除、移動或重新命名既有檔案。
- 不得擅自安裝 npm 套件、框架或第三方依賴。
- 已批准透過已授權的 Figma MCP 讀取及匯出 ORBITAL 設計稿內的素材，並依第 09 節存入專案工作區。此授權不包含修改 Figma 設計稿。
- 若網路或檔案權限限制阻擋素材擷取或儲存，請說明受阻的操作與所需權限，並提出授權請求。
- 除第 09 節已批准的私有素材庫唯讀擷取、Figma MCP 素材擷取與 Google Fonts CDN 字體載入外，不得擅自下載外部圖片、字體或其他素材。
- 不得擅自修改 Codex 權限設定與 VS Code 環境設定。
- 不得擅自執行 Git Push、Reset、Clean 等可能影響版本的操作。
- 修改程式碼前，先說明本次修改範圍及涉及檔案。
- 僅修改與當前任務直接相關的程式碼。
- 若需要大規模重構，必須先取得我的同意。
- 完成任務後，列出新增及修改的檔案、修改內容與測試方法。
- 遇到不確定的設計資訊時，不得自行捏造。

## Git Version Control｜版本控制規範

### 基本原則

- 本專案使用 Git 進行版本控制。
- main 分支僅保留已完成測試的穩定版本。
- 新功能使用 feature/\* 分支開發。
- 修正問題可使用 fix/\* 分支。
- 每次修改應聚焦於單一功能或任務。
- 不得擅自覆蓋使用者尚未提交的修改。

### 開發前

1. 執行 git status，確認目前工作區狀態。
2. 確認目前所在分支。
3. 檢查是否有尚未提交的程式碼。
4. 說明本次修改範圍與預計涉及的檔案。
5. 若需要建立或切換分支，先取得使用者同意。

### 開發完成後

1. 執行必要的程式碼與頁面測試。
2. 使用 git diff 檢查修改內容並提供差異摘要。
3. 列出新增、修改與刪除的檔案。
4. 說明本次變更與可能的影響。
5. 提供建議的 Git Commit Message。
6. 未經使用者明確同意，不得自行執行 git add、commit、push、merge、reset、clean 或 rebase。

### Commit 命名規範

採用以下前綴：

- feat：新增功能。
- fix：修正錯誤。
- style：調整 CSS 與視覺樣式。
- refactor：重構程式碼。
- docs：修改文件。
- chore：環境與專案設定。
- test：測試相關修改。

Commit Message 保留英文類型前綴，描述統一使用簡潔的繁體中文。

- `feat: 完成首頁主視覺區塊切版`
- `fix: 修正手機版導覽列溢出問題`

### 禁止未經授權的操作

不得擅自執行以下操作：

- git push
- git push --force
- git reset --hard
- git clean
- git rebase
- git restore 或其他可能覆蓋使用者修改的操作
- 刪除分支
- 合併分支
- 修改 Git 歷史紀錄
- 將專案發布至公開 Repository

若有必要執行上述操作，必須先說明原因、影響範圍與風險，並取得使用者明確同意。

不得將 API Key、Token、密碼或其他機密資料提交至 Git Repository。

### AI 協作原則

Codex 負責程式碼實作、差異分析及提供版本提交建議。

使用者負責確認修改結果、批准 Commit、分支合併及遠端同步。

本專案以安全、可追蹤、可還原及易於維護為優先。
