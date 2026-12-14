# ORBITAL｜Phase 01 設計規格

## TASK 005-E｜MISSIONS & ARCHIVE（2026-12-13）

[正式 Frame 56:95 與下列素材來源](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=56-95) 對應 `missions.html`、`css/pages/missions.css`。桌面 1440 × 3072，Container 1200，左右各 120，卡片欄距 24。下表為 Figma 與 Edge 量測一致的區塊位置與高度，單位 px。

| Node | y / 高度 | 內容 |
| --- | --- | --- |
| 56:96 | 0 / 80 | 共用主導覽 |
| 56:110 | 80 / 380 | 星雲 860 × 380，56:112 閱讀漸層。56:116、56:123 依原型連至 #board、#profile |
| 56:131 | 460 / 746 | 56:291、302、313 三張 384 × 400 調查卡，56:135 每日任務瀏覽任一星球檔案 0 / 1、+100 XP |
| 56:140 | 1206 / 475 | 56:143 探索員檔案 1200 × 140。56:324、328、332、336、340 各 224 × 90 |
| 56:155 | 1681 / 414 | 56:344、351、358 各 384 × 208，已解鎖 1 / 3 |
| 56:223 | 2095 / 344 | 56:226 冰穹星、56:231 稜帆藻，兩欄各 588 × 144 |
| 56:236 | 2439 / 485 | 56:239 完成紀錄 752 × 277，56:241「冰緣下的回聲」筆記 424 × 277 |
| 56:246 | 2924 / 148 | 共用英文頁尾 |

- 調查卡使用 article、160px 封面、星球代號、Badge 文字狀態、標題、說明、進度、XP 與獎勵。NOVA-07 追查冰下回聲進行中 2/3、+300 XP、深淵回聲徽章。ELYSIA 丈量熔流邊界可接取 0/2、+240 XP、熔流觀測資料。VERAN 比對高原遺構可接取 0/3、+260 XP、高原調查資料。原稿無難度或任務按鈕。
- EXPLORER #007 為 LV.03 星域調查員，完成 3 項，580 / 1,000 XP，距 LV.04 差 420 XP。56:152–154 使用具名稱的原生 progress 顯示本級 80 / 500 XP（16%），另列文字。見習觀測員、軌道巡查員、星域調查員、深空領航員、星際開拓者依序為 0、200、500、1,000、1,800 XP，以 aria-current="step" 標示目前等級。
- 徽章圖片空 alt，狀態、名稱、條件、紀錄獨立。初次接觸於 2091.02.12 解鎖，深淵回聲進行中 2/3，三境行者未解鎖 0/3。56:365、371、377 使用 ol 和 time 依序列出浮光帶光譜掃描、黯霧航線校正、初次星球觀測。
- 重用 Section Title、Tech Primary / Ghost，依實例隱藏右上箭頭，保留文字向下箭頭與 Ghost 刻線。首頁、GALAXY、PLANETS、詳細頁及本頁的頁首與頁尾均啟用 MISSIONS，本頁兩處 aria-current="page"。此紀錄取代先前各階段的停用說明。深潛維持專屬頂列。

### 素材

下表路徑相對於專案根目錄，大小為 bytes。五張重用點陣圖已比對 Figma imageHash 與本機 PNG 的 SHA-1。首屏橫幅高優先，徽章及收藏延遲載入。

| Node | 格式與尺寸 | 大小 | 路徑 |
| --- | --- | ---: | --- |
| 56:111 | PNG 1792 × 768 | 2166879 | assets/images/missions/nebula.png |
| I56:291;56:264 | WebP 1280 × 960 | 1763230 | assets/images/planets/frost-rift.webp |
| I56:302;56:264 | WebP 1536 × 1024 | 2276358 | assets/images/planets/planet-elysia.webp |
| I56:313;56:264 | WebP 1536 × 1024 | 2149068 | assets/images/planets/planet-veran.webp |
| 56:159 | SVG 96 × 96 | 3472 | assets/icons/achievements/first-contact.svg |
| 56:176 | SVG 96 × 96 | 4551 | assets/icons/achievements/abyss-echo.svg |
| 56:198 | SVG 96 × 96 | 5305 | assets/icons/achievements/three-worlds.svg |
| 56:227 | WebP 1536 × 1024 | 2312882 | assets/images/planets/planet-nova-07.webp |
| 56:232 | 透明 PNG 1024 × 1536 | 2034020 | assets/images/deep-dive/sail-algae.png |

56:101、248 重用 assets/icons/orbital-logo.svg，56:123 沿用 assets/icons/tech-corners.svg，詳見共用元件紀錄。

### 驗收及後續

- Edge 以本機 HTML 進行整頁截圖目視比對與 DOM 量測。Rendered Fonts 確認 Science Gothic、Noto Sans TC。1440、1280、1024、768、390、320px 各測 16 / 32px 根字級及一般 / forced-colors，共 24 組主內容無水平溢出。暫定採容器查詢與 Grid 自動換欄，小尺寸改直排，強制色彩恢復原生進度條。
- 五頁共 50 個導覽及品牌連結、兩個原型錨點、Tab、Shift+Tab、Enter、Hover、Focus 及 PLANETS → NOVA-07 預覽 → 詳細頁 → DEEP DIVE 通過。本頁無停用控制項。六頁及元件展示頁載入、標題及圖片抽查正常，未見執行例外或請求失敗。未做逐像素差異、讀屏或實機測試。
- P0、P1 各 0。P2 兩項追蹤，TASK 007 處理既有共用布局在 200% 根字級下的水平溢出（768px 實寬 866、320px 實寬 338），TASK 008 評估橫幅無損 WebP（本次禁用 Canvas，保留原始 PNG）。手機布局待確認。
- TASK 006 再處理任務判定、獎勵、經驗值、等級、解鎖、探索紀錄及 Local Storage。此次僅靜態展示。

## TASK 005-D-FIX 星球探索路徑

- 使用者核准在 NOVA-07 預覽（21:207）觀測數據下方新增詳細頁入口。此 UX 補強超出 Figma 原稿，待後續同步設計稿。TASK 005-F 的入口確認事項已處理。
- 依序從 planets.html 的「檔案預覽」進入 #archive-preview，再由「查看完整檔案」前往 planet-detail.html，點「開始下潛」進入 deep-dive.html。保留深潛返回詳細頁、詳細頁返回資料庫及 Ghost「返回星球索引」連至 #archive-index 的操作。
- 新連結使用 Tech Primary、btn__icon 右上箭頭及無障礙名稱「查看完整檔案：NOVA-07」。兩個連結依 DOM 順序放入 .archive-preview__actions，使用 Flexbox 自然換行，間距 var(--space-16)，高度隨內容增加。
- Edge 159 測試 1440、1280、1024、768px 並排，390、320px 換行。一般及強制色彩搭配 16、32px 根字級，預覽區均無水平溢出。32px 根字級下 768、320px 仍有既有全頁溢出，留待 TASK 007。
- TASK 005-D Review 兩項 P2 留待 TASK 007。提升深潛頂列 NOVA-07 返回操作的辨識度，並檢查 sticky 頂列高度與錨點偏移，避免遮住目標內容。

## TASK 005-D｜NOVA-07 深潛探索

[52:621 正式入口](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=52-621) 位於 29:100，為 29:125「開始下潛」的目的地。1440 × 900px 原型包含 52:627 專屬頂列（72px）及 52:622 捲動視窗（828px）。52:623 與 33:102 中的 46:396 都引用 [46:309 連續場景](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=46-309)，共用一份 1440 × 3180px 內容。38:177 為前版，43:270 為範例。網頁採文件自然捲動，桌面全高 3252px，無全站選單或頁尾。

| 導覽 → 定位點 | 站點及深度 | 原生錨點 | 場景內 Y | 資訊面板 Node／Y |
|---|---|---|---:|---|
| 52:639 → 52:624 | 冰潮裂谷 0 m | #surface | 0 | 46:375／112 |
| 52:641 → 52:625 | 浮光帶 280 m | #drift | 1240 | 46:380／1396 |
| 52:643 → 52:626 | 玄煙熱泉群 1,420 m | #vents | 2320 | 46:385／2510 |

- `deep-dive.html` 使用唯一 h1、各站 h2 及深度文字，沿用品牌、Container、Section Title 字體與色彩變數。桌面頂列使用 sticky 與原生錨點偏移，沒有鎖定捲動。原型只有三個站點操作，未指定離開路徑。為支援鍵盤返回，沿用頂列 NOVA-07 文字連至 planet-detail.html，品牌回 index.html，均屬網頁導覽決定。
- `css/pages/deep-dive.css` 將 .dive__water 背景、.dive-stop__art 透明前景與 .dive-stop__hud 資訊面板分層。背景 Y 為 0、700、1140、1840、2280px，相鄰圖層重疊 200px，依 46:313、316、319、322 以 CSS 遮罩在 0、100、200px 使用 0%、46%、100% 不透明度。面板 X 120px，桌面 458 × 164px，底色 #090B18／92%。裝飾層不攔截點擊。
- 後續若核准 GSAP ScrollTrigger，可依站點進度驅動前景與觀測艙。Three.js 可替換獨立視覺層，保留靜態圖片、文字、鍵盤導覽與減少動態效果的替代方案。本次無動畫或場景腳本。

### 素材

下列路徑皆相對於 `assets/images/deep-dive/`。十張原圖 SHA-1 與 Figma 一致，與詳細頁素材不同。保留同名 PNG。前五張另存 WebP，Edge 解碼 RGBA 一致，合計減少 15.9%。透明圖轉檔後像素有差異，正式頁沿用 PNG，未保留試轉檔。首屏裂谷優先載入，觀測艙正常載入，其餘延遲載入。52:628 重用 `assets/icons/orbital-logo.svg`。

| 圖層 | 使用檔名 | 解析度 | PNG bytes | 使用的 WebP bytes |
|---|---|---|---:|---:|
| 46:311 | `ice-rift.webp` | 1536 × 1024 | 2852267 | 2378958 |
| 46:314 | `ice-transition.webp` | 1536 × 1024 | 2481496 | 2428912 |
| 46:317 | `subglacial-drift.webp` | 1440 × 828 | 2430374 | 1906680 |
| 46:320 | `vent-transition.webp` | 1536 × 1024 | 2163314 | 1873922 |
| 46:323 | `seafloor-vents.webp` | 1440 × 828 | 2215759 | 1621134 |
| 46:325、46:326 | `sail-algae.png` | 1024 × 1536 | 2034020 | — |
| 46:327 | `veil-ray.png` | 1536 × 1024 | 2129223 | — |
| 46:328 | `vent-colony.png` | 1064 × 1478 | 1883946 | — |
| 50:363 | `bell-cluster.png` | 1359 × 1157 | 1878660 | — |
| 49:361 | `probe.png` | 1536 × 1024 | 2372715 | — |

### 驗收與後續

- Edge 159 實測 1440、1280、1024、768、390、320px，16／32px 根字級及一般／強制色彩共 24 組。未見水平溢出或前景遮擋面板，已修正 320px 放大品牌斷行。首屏及全景截圖對照原稿，三個站點捲動位置與面板位置符合桌面設計。Science Gothic、Noto Sans TC、圖片解碼、焦點、Hover、Tab 正反向、Enter、雙向跨頁、四頁主要路徑及元件展示頁回歸正常。未見 Console 或 Network 錯誤。無額外停用控制項。未做實機、讀屏及全頁逐像素比對。
- P0、P1 各 0，P2 共 2 項。TASK 007 確認手機 HUD 與前景裁切，暫定容器不超過 72rem 時頂列隨頁面捲動、前景與文字依序分開排列。TASK 008 評估透明 PNG 多解析度與進一步無損壓縮。
- TASK 005-C Review 延後事項另列。TASK 005-F 的 NOVA-07 預覽入口已於 TASK 005-D-FIX 補齊。TASK 007 檢查 NOVA-07 標題 13cqi 對字級放大的影響。TASK 008 評估棲地及生物圖片多解析度與 srcset。

## TASK 005-C｜NOVA-07 冰穹星詳細資料

[正式頁面 29:101](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=29-101) 對應 `planet-detail.html`、`css/pages/planet-detail.css`。1440px 桌面實測高 3092px，主容器寬 1200px，兩側各 120px。各區位置和高度四捨五入至整數後與設計稿一致。

| 區塊 | Node | Y／高度（px） | 內容與布局 |
|---|---|---|---|
| 頁首 | 29:102 | 0／80 | 共用 Header，PLANETS 為所屬分類 |
| 星球主視覺 | 29:116 | 80／768 | 29:120 星球名稱與介紹，29:117 右側 888 × 620px 圖框，29:118、29:119 漸層，29:132 四欄觀測值，29:137 探索路線 |
| 調查紀錄 | 29:160 | 848／680 | 29:162 標題、29:166 三筆紀錄，左欄寬 450px，29:167 探針畫面 696 × 552px |
| 棲地剖面 | 29:172 | 1528／628 | 29:174 標題、29:178 三張 384 × 368px 卡片，圖片高 184px |
| 生物圖鑑 | 29:179 | 2156／788 | 29:181 標題、29:185 三張 384 × 448px 卡片，圖片高 236px，29:186 返回軌道視圖 |
| 頁尾 | 29:193 | 2944／148 | 共用英文 Footer |

### 數據與原型

- Figma 67:119、21:218、29:132 的直徑均為 16,400 km，溫度均為 −33°C。首頁寫「32 地球時」，資料庫與詳細頁寫「32 h」。詳細頁採「平均氣溫」，前兩頁採「平均溫度」。所屬星系為黯霧星系，首頁另列氣候條件「惡劣」。保留各稿原文。四項觀測資料以 dl 呈現，採數字排版 Token，不拆分直徑逐字微調字距。
- 首頁 NOVA-07 的「查看星球檔案」已連到詳細頁，另兩顆星球仍停用。詳細頁頁首頁尾以 aria-current="location" 標示 PLANETS 所屬分類，連回 planets.html。Figma 21:170、12:70 均未提供進入詳細頁的原型路徑。資料庫保留 #archive-preview 並依使用者核准新增詳細頁入口，星系圖維持原狀。
- 29:139、29:146、29:153 分別連到 #expedition、#habitats、#field-guide。29:186 依原型回到 #orbit。29:125「開始下潛」已連至 deep-dive.html（52:621）。重用 Section Title、Badge、Tech Primary 與 Ghost。章節按鈕不顯示箭頭，保留圖示節點支援焦點框和刻線。
- 主視覺以獨立的 .orbit__stage 放置靜態圖片。後續若核准 Three.js，可只替換此展示層，保留圖片後備、文字、數據及原生導覽。

### 素材

29:117 與首頁卡片 67:181 圖片雜湊相同，重用 `assets/images/planets/planet-nova-07.webp`（1536 × 1024，2,312,882 bytes），高優先權載入。原圖 `assets/images/planet-nova-07.png` 為 2,657,971 bytes。Logo 與 Tech 刻線沿用共用素材。

以下六組檔案皆位於 `assets/images/planets/`，各保留同名 .png 與 .webp，解析度均為 1280 × 960。PNG 的 SHA-1 符合 Figma，Edge 離線編碼後逐像素 RGBA 相同。正式頁面延遲載入 WebP，合計減少 16.7%。

| Figma 圖層 | 檔名（不含副檔名） | PNG bytes | WebP bytes |
|---|---|---:|---:|
| [29:168、I29:258;29:218](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=29-168) | `frost-rift` | 2115185 | 1763230 |
| [I29:267;29:218](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=29-267) | `subglacial-light` | 2354805 | 2056934 |
| [I29:276;29:218](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=29-276) | `hydrothermal-vents` | 2110205 | 1694052 |
| [I29:285;29:227](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=29-285) | `prism-sail-algae` | 1801417 | 1624614 |
| [I29:293;29:227](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=29-293) | `echo-veil-ray` | 1509796 | 1214388 |
| [I29:301;29:227](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=29-301) | `bellpulse-colony` | 1954761 | 1517670 |

### 驗收及待辦

- Edge 159 實測 1440、1280、1024、768、390、320px，根字級 16／32px，搭配一般與強制色彩共 24 組。修正桌面代號斷行後主內容無水平溢出。Rendered Fonts 確認 Science Gothic 和 Noto Sans TC。首頁入口、四個錨點、PLANETS 預覽與返回、GALAXY 索引、Tab 正反向、Enter、Hover、Focus、停用操作及共用元件展示頁回歸正常。未見腳本或資源錯誤。以畫面及 DOM 量測核對，未做整頁像素差異、實機或讀屏測試。
- P0、P1 尚餘 0。P2 共 4 項。TASK 006／007 延續手機導覽焦點順序及放大字級共用布局溢出（768px 頁寬 866px、320px 頁寬 338px）。TASK 007 確認本頁窄版布局與數值換行，以及調查紀錄首段的中英混排斷行差異。暫定容器不超過 72rem 時主圖與介紹分列，調查紀錄改單欄，觀測值自動換欄。45rem 以下含臨界值時圖說置於圖下。卡片依可用寬度換列，內容可撐高。
- TASK 005-B Review 延後事項：TASK 006 補齊搜尋與篩選控制項的完整互動狀態。TASK 007 確認 PLANETS Banner 在 1920px、2560px 的超寬布局。

## TASK 005-B｜PLANETS 星球資料庫

[正式頁面 21:170](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=21-170) 對應 `planets.html` 與 `css/pages/planets.css`。桌面 1440 × 1940px，主容器寬 1200px，左右各 120px。下表為 Figma 與 Edge 實測一致的整數尺寸。

| 區塊 | Node | Y／高度（px） | 布局與內容 |
|---|---|---|---|
| 頁首 | 21:171 | 0／80 | 共用 Header，PLANETS 為目前頁 |
| 資料庫介紹 | 21:185 | 80／424 | 21:189 文案寬 448px，主標 64/80px。右圖 782 × 424px，21:187、21:188 為左側及底部漸層 |
| 星球檔案 | 21:194 | 504／728 | 21:195 標題、21:198 搜尋、21:204 分類、21:205 筆數。21:206 共三張卡片，欄距 24px |
| NOVA-07 預覽 | 21:207 | 1232／560 | 21:209 圖框 588 × 432px，21:211 資訊寬 466px，21:218 以 dl 列出直徑 16,400 km、自轉週期 32 h、平均溫度 −33°C |
| 頁尾 | 21:219 | 1792／148 | 共用英文 Footer，PLANETS 為目前頁 |

### 元件、導覽及操作

- 重用 Section Title、Badge、Tech Button。資料庫採 [21:332](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=21-332)，與首頁 67:180 不同。透過 `.planet-card--archive` 延用共用骨架，384 × 408px，圖片 384 × 184px，底部漸層 52px。操作列距卡頂 344px，使用 Secondary。21:354 Primary 及 21:435 Ghost 保留圖示節點供刻線及焦點使用，依原稿隱藏箭頭。
- 三頁頁首及頁尾可互相導覽，品牌返回首頁，MISSIONS 停用。原型 21:354 及 21:435 均跳至 `#archive-index`。僅 I21:369;21:343 跳至 `#archive-preview`。ELYSIA、VERAN 無點擊目的地，採停用色。首頁「查看星球檔案」及資料庫「檔案預覽」均補上個別星球名稱。TASK 005-C 已啟用首頁 NOVA-07 詳細頁入口。
- 搜尋及 21:361、21:363、21:365、21:367 的全部、冰洋、火山、岩質按鈕皆用原生 disabled。「全部」預設選取，共 3 筆檔案。TASK 006 再規劃搜尋、篩選及筆數同步，原稿沒有排序或分頁。

### 素材

- [21:186 橫幅](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=21-186) 保留 `assets/images/planets/archive-banner.png`（2,179,018 bytes），首屏優先載入 `assets/images/planets/archive-banner.webp`（1,823,360 bytes）。Edge 離線編碼前後均為 1536 × 864，解碼 RGBA 逐像素一致，減少 16.3%。
- [21:200 搜尋圖示](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=21-200) 為 `assets/icons/archive-search.svg`，16.1 × 16.1，530 bytes。沿用既有 Logo、Tech 箭頭與刻線，來源見共用元件紀錄。
- 三張圖層 21:333 與原始 PNG 的 SHA-1 相符，重用 1536 × 1024 WebP，均採延遲載入。I21:369;21:333 及預覽 21:210 使用 `assets/images/planets/planet-nova-07.webp`（2,312,882 bytes），I21:387;21:333 使用 `assets/images/planets/planet-elysia.webp`（2,276,358 bytes），I21:405;21:333 使用 `assets/images/planets/planet-veran.webp`（2,149,068 bytes）。

### 整頁驗收及後續事項

- Edge 159 整頁截圖與原稿目視比對，Rendered Fonts 為 Science Gothic、Noto Sans TC。三頁導覽、兩處品牌、三個原生錨點操作、Tab、Shift+Tab、Enter、Hover、Focus、4 個停用連結及 5 個停用控制項均已測。首頁、GALAXY 錨點及元件展示頁回歸正常，未發現 Console 或載入錯誤。未做實體手機、讀屏或整頁像素差異分析。
- 1440、1280、1024、768、390、320px，根字級 16／32px，一般及強制色彩共 24 組，主內容無水平溢出。暫定以 19rem 最小欄寬自動換欄，控制項換列，容器不超過 60rem 時橫幅與預覽改單欄。
- 本頁 P0、P1 各 0。P2 共 3 項，TASK 006／007 處理既有手機導覽焦點順序、32px 根字級時的共用布局溢出（768px 頁寬 866px，320px 頁寬 338px），TASK 007 確認本頁窄版布局及搜尋提示 9cqi 上限。星球圖片解析度優化仍留待 TASK 008。
- TASK 005-A Review 延後事項另列。TASK 006 處理星系圖選擇星域提示、星域切換功能與選取狀態。TASK 007 確認手機版星系定位點與名稱的識別方式。

## TASK 005-A｜GALAXY 星系探索圖

[正式桌面稿 12:70](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=12-70) 對應 `galaxy.html` 和 `css/pages/galaxy.css`。1440px 桌面寬度下實測總高 2372px，主要容器寬 1200px，左右各 120px。

| 區塊 | Node | Y／高度（px） | 設計與實作 |
|---|---|---|---|
| 頁首 | 12:71 | 0／80 | 共用 Header，GALAXY 為目前頁 |
| 星系航圖 | 12:91 | 80／944 | 12:86 標題距頂 64px，h1 為 64/80px。100:181 左側漸層寬 660px，100:182 為目前選取圖例 |
| 星系詳情 | 12:85 | 1024／640 | 18:140、18:141 標題距頂 48px。12:116 雙欄 1200 × 432px，左圖 600 × 432px，下緣漸層 100px。右欄 504px，12:190 代表星球與 12:124、12:125 觀測類型使用定義清單 |
| 星系索引 | 12:128 | 1664／560 | 12:130 標題與描述，12:134 三欄間距 24px。12:162 的實例 12:194、12:204、12:214 各 384 × 328px，圖片 384 × 128px，下緣漸層 52px |
| 頁尾 | 12:135 | 2224／148 | 共用 Footer，依本頁設計採英文導覽 |

重用 Container、Section Title、Tech Primary 與既有色彩、字體、間距和圓角變數。索引使用專屬圖文結構，原稿沒有 Badge 或卡片操作。首頁頁首與頁尾均可進入 GALAXY，HOME 和品牌回首頁。PLANETS 已連至 `planets.html`，MISSIONS 維持停用。

### 航圖與素材

航圖採用置中 cover 的固定比例圖框。文字及圖例為 HTML，區域中心由原稿座標換算百分比，圖層與文字分離。三枚 SVG 各 36 × 36px，包含 10px 圓點與光暈。

| Figma 來源 | 本機素材 |
|---|---|
| [航圖 12:96](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=12-96) | `assets/images/galaxy/galaxy-atlas.png` 原圖 2,515,984 bytes，`assets/images/galaxy/galaxy-atlas.webp` 2,163,878 bytes。Edge 離線編碼後均為 1585 × 992，解碼 RGBA 完全一致，首屏高優先權 |
| [黯霧 100:170](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=100-170) | `assets/icons/umbra-marker.svg`，中心 (797, 298) |
| [琥珀 100:175](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=100-175) | `assets/icons/amber-marker.svg`，中心 (1253, 493) |
| [赤燼 100:180](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=100-180) | `assets/icons/cinder-marker.svg`，中心 (779, 781) |
| 12:117、I12:194;12:163、I12:204;12:163、I12:214;12:163 | 重用首頁精選星球的 `assets/images/planets/planet-nova-07.webp`、`planet-elysia.webp`、`planet-veran.webp`，延遲載入。12:77 及頁尾沿用 `assets/icons/orbital-logo.svg` |

Figma 原型僅有 12:126 點擊捲至 12:128，採原生 `#system-index`。星域為靜態標記，預設顯示黯霧星系。後續若核准切換星域，需補齊其他詳情及鍵盤操作規格。

### 驗收與暫定方案

- Edge 159 完整頁面截圖與 Figma 目視比對，五段尺寸符合，Rendered Fonts 確認 Science Gothic 與 Noto Sans TC。頁首頁尾雙向跳轉、品牌返回、滑鼠、Tab、Shift+Tab、Enter、Hover、Focus、四個停用連結、首頁 Hero 錨點及元件展示頁回歸正常。未見網路或腳本錯誤。
- 1440、1280、1024、768、390、320px × 根字級 16／32px × 一般／強制色彩，共 24 組。主內容無水平溢出，定位點比例一致。未做實體手機、讀屏軟體或逐像素整頁比對。
- P0、P1 各 0。P2 共三項。前兩項沿用 TASK 006／007 的手機導覽焦點順序及放大字級共用布局溢出（768px 頁寬 866px、320px 頁寬 338px）。第三項留待 TASK 007 確認本頁暫定布局，容器不超過 60rem 時標題與圖例移出航圖、詳情改單欄，42rem 以下含臨界值將名稱改列圖下，圖上保留定位點。索引按可用空間換欄。

## TASK 004-E｜首頁整合驗收（2026-12-13）

基準為 `feature/homepage` 的 `bf20818`，TASK 004-A 至 004-D 均已完成。以 Edge 159 無頭模式開啟本機首頁，與 [Figma 首頁 V2](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-94) 完整截圖及圖層尺寸比對。1440px 寬、根字級 16px 時總高 3116px。

| 區塊 | Node | Figma Y／高度（px） | 實測 Y／高度（px） |
|---|---|---|---|
| Header | 68:700 | 0／80 | 0／80 |
| 004-A Hero | 67:95 | 80／1144 | 80／1144 |
| 004-B About | 67:130 | 1224／684 | 1224／684 |
| 004-C Featured Planets | 67:144 | 1908／680 | 1908／680 |
| 004-D Exploration Data | 67:154 | 2588／380 | 2588／380 |
| Footer | 67:165 | 2968／148 | 2968／148 |

- 主容器 X 120、寬 1200px，Hero 觀測列置中寬 928px。背景、漸層、分隔線、星球及研究站裁切目視符合。三張卡片按鈕距卡頂均為 358px，四個數據框均為 282 × 160px。未完成連結按規範停用，與原稿可用色不同。以縮圖目視及 DOM 量測比對，未做逐像素差異分析。
- HTML 標籤閉合，單一 h1、5 個唯一 ID、4 個區塊標題關聯有效。未發現未定義的 CSS 變數、內嵌樣式或腳本、假連結或展示頁樣式混用。Rendered Fonts 確認 Science Gothic 與 Noto Sans TC。五張 WebP 均有尺寸及原始 PNG，主圖高優先權，其餘四張延遲載入。兩處 Logo 由 SVG 自帶尺寸及 32px 圖示框保留空間。未見明顯圖片位移、資源失敗或腳本錯誤。
- 頁首與頁尾品牌、HOME 和首頁連結均回到頁首，兩處目前頁標記有效。Hero 預設、移入、焦點、點擊、Enter、Tab 及 Shift+Tab 正常，錨點定位到唯一的精選星球標題容器。逐一點擊 9 個停用連結，網址均未變動。
- Edge 以 1440、1280、1024、768、390、320px，根字級 16／32px 及一般／強制色彩交叉檢查 24 組。主內容均無水平溢出。32px 下 768px 頁首捲動寬 866px，320px 頁首頁尾使頁寬達 338px。強制色彩全頁截圖會改變模擬配色，重新載入後以一般視窗截圖及計算樣式複核，文字、邊框及停用狀態可辨。
- 獨立展示頁通過 Explore 跳轉、三款 Tech 按鈕的預設、移入、鍵盤焦點、停用及強制色彩檢查。Badge、Section Title、Planet Card V2 正常顯示。環境未提供 Lighthouse CLI，未取得評分、LCP 或正式 CLS。

### 驗收結論與排程

P0、P1 均為 0，無需修正程式碼。P2 按工作項目計 10 項，前 9 項已核准延後，第 10 項為本次新增建議。

1. TASK 005 串接星球卡片正式目的地。
2. TASK 005 為各星球連結補上可區分的無障礙名稱。
3. TASK 006／007 對齊手機導覽視覺及 DOM 焦點順序。
4. TASK 007 處理上述頁首與頁尾放大字級溢出。
5. TASK 007 評估數值上限 29cqi 對窄螢幕字級放大的限制。
6. TASK 007 核對數據卡 column-reverse 的數值優先視覺順序與讀屏名稱優先順序。
7. TASK 007 確認正式響應式布局及換欄方式。
8. TASK 008 評估星球卡片圖片解析度及載入效能。
9. TASK 008 確認發布時排除 components-preview.html 及專屬樣式的方式。
10. TASK 007 檢視頁首英文導覽文字的語言標記，目前沿用頁面 zh-Hant，建議以 lang="en" 協助讀屏切換發音。

## 已確認的設計來源

依 TASK 002-A 唯讀稽核與 TASK 002-B 核准項目整理。[首頁 V2](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-94) 使用 67:94，精選星球卡片 V2 使用 67:180（384 × 424px）。Explore（1:32）及 Tech（21:243）依各頁設計稿使用。

桌面基準 1440px，12 欄 Stretch，欄距 24px，左右各 120px，內容最大寬度 1200px。容器置中，其他尺寸不強制使用桌面欄格。全站背景 Surface/Canvas 為 #090B18，主要文字 Text/Primary 為 #F5F2FF。

## 首頁 Hero｜NOVA-07

### 正式設計與排版

- [首頁 V2 主視覺 67:95](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-95) 位於 80px 頁首下方，基準尺寸 1440 × 1144px，底色 Surface/Canvas。以下 Y 值相對於 Hero 頂端。最下方 Y 1143 為 1px Border/Subtle 分隔線，下方接已實作的 About ORBITAL（67:130）。
- 文字容器最大 1200px，置中排列。67:114 於 Y 104 顯示「NOVA-07  /  冰穹星」，14/20px，字距 2.4px，英文 Science Gothic 500、中文 Noto Sans TC 400，Text/Accent。
- 67:115 於 Y 132 顯示 THE AZURE ABYSS，Science Gothic 700、64/80px、字距 7px、Text/Primary。67:116 於 Y 216 顯示「黯霧星系的藍色深淵」，Noto Sans TC 400、16/24px、字距 2px、Text/Secondary。
- [主行動 67:117](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-117) 位於 Y 264，184 × 48px，實例來源為 Tech Primary 21:244。重用 `.btn.btn--tech.btn--primary` 和 `.btn__icon`，依實例改用文字 ↓。原型點擊後捲至 [精選星球標題 67:145](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-145)。已啟用原生連結 `href="#featured-planets"`，目標為唯一的標題容器。
- 觀測資料 67:119 位於 Y 1032，桌面 928 × 80px，圓角 12px、Surface/Section、1px Border/Subtle。五組 160 × 56px 的詞條以 1 × 36px 分隔線及兩側各 8px 隔開。標籤 14/20px、字距 1px，值為粗體 16/24px。數字以 Numeric/Figure Style 排版，不拆分單一數字設定逐字字距。

### 素材與圖層

- [NOVA-07 靜態預覽圖 67:97](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-97) 由 Figma MCP 取得，原始 PNG 1536 × 1024，2,268,057 bytes，存於 `assets/images/planets/hero-nova-07.png`。星空、星球與軌道已合成，未包含文字或按鈕。圖片以高優先權載入。
- 舞台 67:96 位於 Y 336，1440 × 672px，以 cover 置中裁切，不旋轉，圖片不透明度 100%，一般混合。上方 67:98 為 64px Canvas 至透明，下方 67:99 為 48px 透明至 Canvas。CSS 依舞台高度等比縮放漸層，裝飾層不接收點擊。

- 網頁使用 `assets/images/planets/hero-nova-07.webp`，保留上述原始 PNG。以 Edge 內建編碼器轉換後為 1,916,692 bytes，減少約 15.5%。兩圖皆為 1536 × 1024，Edge 解碼後逐像素 RGBA 相同，皆完全不透明。

### 暫定與後續

- 窄螢幕標題暫用 0.75vw 字距，上限為原有 7px。視窗不超過 11rem 時採 1.625rem 與一般字距，避免放大文字後拆開英文單字。僅標題在必要時允許字內斷行。
- 強制色彩模式使用 Canvas 與 CanvasText。桌面資料以垂直實線分隔，窄螢幕改用各項底線。Edge 預設字級由 16px 放大至 32px 時，六種測試寬度的 Hero 均無水平溢出；320px 下頁首與頁尾仍使頁面寬達 338px，另待共用布局檢查。

- 暫定 RWD 建議方案：60rem 以下（含）縮小標題、允許換行並將資料依 DOM 順序自動分欄。40rem 以下（含）舞台改用原圖 3:2 比例。高度由文流決定，手機規格待確認。
- 後續階段若批准動畫或 Three.js，可在舞台內擴充，保留靜態圖作後備，文字、資料與導覽維持 HTML。現階段沒有動態效果。

## 首頁 About ORBITAL｜品牌故事

- [首頁 V2 關於 ORBITAL 67:130](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-130) 接在 Hero 分隔線後，頁面 Y 1224。桌面 1440 × 684px，Surface/Section 背景，底部 1px Border/Subtle。以下座標相對於區塊左上角。
- 介紹 67:134 使用 `.container`、`.section-title` 與其 label、heading、description 樣式，位置 (120, 124)，408 × 214px。About 局部間距 16px。英文標籤 Science Gothic 500、14/20px、字距 2.4px、Text/Accent，中文標題 Noto Sans TC 700、40/50px。故事 16/24px，中文 400，ORBITAL 和 2089 使用 Science Gothic 500。正文 Text/Secondary，結語 Text/Primary。
- [軌道研究站 67:131](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-131) 原始 PNG 位於 `assets/images/exploration/orbital-research-station.png`，1280 × 960，2,036,774 bytes。圖片框 (600, 0)，840 × 496px，置中 cover。左緣 67:132 寬 288px，下緣 67:133 高 136px，以區塊背景色漸變。使用 lazy 與 async，保留原圖。首頁改用 `assets/images/exploration/orbital-research-station.webp`。Edge 無損編碼後為 1,661,230 bytes，減少約 18.4%，解析度不變，解碼後逐像素 RGBA 完全一致。
- 實作驗證：介紹容器與圖片共用 Grid 區域，漸層限制在圖片框內。Edge 在 961、1024、1100、1200px 寬度下，以 16px 和 32px 根字級測試，文字欄與圖片框至少相隔約 31px，無需調整堆疊順序。
- 理念清單 67:139 位於 (120, 492)，寬 1200px。67:140、67:141、67:142 共用 About / Principle（1:40），只有標題與文字。局部 `.value-card` 寬 384px、最小高度 108px，欄距與水平內距均 24px。Surface/Card、1px Border/Subtle、圓角 8px。標題 24/30px 粗體，說明 16/24px 一般字重，間隔 8px，整組垂直置中。
- 暫定 RWD 建議：60rem 以下（含）依 DOM 順序堆疊介紹、圖片、理念清單，移除圖片左側漸層。卡片依可用空間與字級換列，內容可自然增高。強制色彩模式採系統文字、背景與邊框，隱藏裝飾漸層。手機正式布局待確認，320px 搭配 200% 字級的既有頁首頁尾溢出留待 TASK 007。

## 首頁 Featured Planets｜精選星球

- [首頁 V2 精選星球 67:144](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-144) 接在 About 後，1440 × 680px，Surface/Canvas，底部 1px Border/Subtle（67:153）。1200px 容器內的 Section Title（67:145）從 Y 80 開始，14px 後接描述（67:148），再隔 28px 接卡片列（67:149，Y 224）。
- 三張 Planet Card V2（67:180）各 384 × 424px，欄距 24px，沿用 Badge、Ghost（21:302）及既有箭頭。圖片置中 cover，384 × 220px，底部 52px 漸層。原型的 67:188 實例只有切換至 Hover（21:309），沒有詳細頁網址。TASK 005-C 已依需求將 NOVA-07 連至 planet-detail.html，ELYSIA 與 VERAN 仍停用。
- 下表圖片來自卡片實例內的 67:181。三份原圖 SHA-1 均符合 Figma，NOVA-07 沿用展示頁原圖。Edge 離線轉檔前後均為 1536 × 1024、完全不透明，解碼 RGBA 差異為零。首頁延遲載入 WebP，保留 PNG。

| 卡片與圖層 | PNG 路徑及 bytes | WebP 路徑及 bytes |
|---|---|---|
| [NOVA-07](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-150) · I67:150;67:181 | `assets/images/planet-nova-07.png` 2,657,971 | `assets/images/planets/planet-nova-07.webp` 2,312,882 |
| [ELYSIA](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-151) · I67:151;67:181 | `assets/images/planets/planet-elysia.png` 2,683,958 | `assets/images/planets/planet-elysia.webp` 2,276,358 |
| [VERAN](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-152) · I67:152;67:181 | `assets/images/planets/planet-veran.png` 2,555,777 | `assets/images/planets/planet-veran.webp` 2,149,068 |

- 暫定 RWD 採 Grid 自動換欄，最小欄寬取 19rem 與可用寬度較小者。同列卡片由描述區撐高，按鈕底部對齊。
- Edge 驗證 1440、1280、1024px 三欄，768px 兩欄，390、320px 單欄。根字級由 16px 調至 32px 時均為單欄，本區無水平溢出。已測試 Hero 滑鼠與 Enter 跳轉、Hover、鍵盤焦點、Tab 正反向、停用連結、強制色彩、字體與圖片載入。

## 首頁 Exploration Data｜探索數據

- [首頁 V2 探索數據 67:154](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-154) 位於精選星球分隔線後，Y 2588，1440 × 380px。67:155 由 #202047 向下漸變至 Surface/Section，底部 67:164 為 1px Border/Subtle，接頁尾。全由 CSS 繪製，無外部素材。
- 重用 1200px `.container` 及 `.section-title`（67:156），標題從 Y 56 開始，高 78px，無描述。下隔 26px 接 67:159，四欄各 282 × 160px，使用 24px Grid Gutter。指標元件 1:43 使用 Surface/Card、1px Border/Subtle、8px 圓角，水平內距 24px，內容垂直置中，數值與名稱間隔 8px。
- 67:160 至 67:163 依序為發現星球 12、探索星系 8、開拓點數 3k、探索者加入 10k+。數值及後綴共用 Science Gothic Bold Display 64/80px。原稿 12 的逐字字距為 5、3.25px，8 為 0，3k 的 3 為 2.75px，10k+ 的首兩字為 5、0.5px。實作沿用 `--font-variant-numeric`，僅 1 使用比例字形匹配原稿窄字形，末字不另加尾端空白。名稱為 Noto Sans TC Regular 16/24px，字距 1px，Text/Secondary。
- 暫定 RWD 使用 Grid 自動換欄，最小欄寬取 16rem 與可用寬度較小者。數值上限為卡片內容寬度的 29%，避免 10k+ 拆行。強制色彩使用 Canvas 及 CanvasText 邊框。Edge 六種指定寬度及 16、32px 根字級均無區內水平溢出。
- Phase 01 使用靜態 dl，依序以 dt 和 dd 關聯名稱與數值。後續若核准動態資料或動畫，可更新 dd 並保留語意結構。

### 延後處理

- TASK 005 啟用星球卡片連結時，補充可區分各星球的無障礙名稱。
- TASK 007 檢查手機導覽焦點順序及 200% 根字級下的共用布局溢出。320px 涉及頁首頁尾，另在 768px 測得頁首寬達 866px。
- TASK 008 評估星球卡片圖片尺寸及載入效能。

## 主導覽素材

- [首頁 V2 主導覽 68:700](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=68-700) 的軌道標誌框為 `68:705`。實際素材來自 [orbital-planet 向量（Node ID 68:706）](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=68-706)，匯出格式為透明 SVG，本機路徑為 `assets/icons/orbital-logo.svg`，置中於 32 × 32px 圖示框。
- 暫定在 46rem 以下（含）將品牌移至上排，導覽分組換行。可用連結的 Hover 暫用 Text/Accent，Focus 沿用全站樣式。

### TASK 006／007 待處理：手機版焦點順序

窄螢幕上 Logo 顯示在導覽上方，DOM 仍將左側導覽排在 Logo 前。目前按 Tab 會先聚焦 HOME，再向上跳到 ORBITAL。TASK 006 實作手機選單時需協調視覺與 DOM 順序，TASK 007 以 Tab、Shift+Tab 驗收選單開合時的焦點順序。

## 共用頁尾

- [首頁 V2 頁尾 67:165](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-165) 為 1440 × 148px，背景 Surface/Canvas。內容置中 1200px，底線位於 Y 112，厚 1px，使用 Border/Subtle。實作採最小高度，允許內容撐高。
- 品牌區位於 (120, 30)，192 × 32px。[軌道向量 67:168](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-168) 與頁首 68:706 相同，重用 `assets/icons/orbital-logo.svg`。圖示框 32px，間距 8px，ORBITAL 使用 Science Gothic 700、24/30px、字距 3px、Text/Primary。
- 其餘文字均為 14/20px、字距 0。左側「ORBITAL 星際探索局」位於 Y 76，英文 Science Gothic 500、中文 Noto Sans TC 400。右側「© ORBITAL 2089」位於 (1136, 45)，寬 184px，靠右，Science Gothic 500。兩者皆為 Text/Muted。
- 導覽位於 (484, 24)，每項 108 × 44px，間距 16px，Noto Sans TC 500，Text/Secondary。首頁下方間隔 4px 顯示 36 × 2px 的 Primary/300 底線。品牌與首頁可返回首頁，星系圖已連至 `galaxy.html`，星球資料庫已連至 `planets.html`，探索任務待建頁後啟用。
- Figma MCP 已核對 GALAXY（12:135）、PLANETS（21:219）、PLANET DETAIL（29:193）、MISSIONS（56:246）的英文導覽 HOME、GALAXY、PLANETS、MISSIONS。四頁均使用 Science Gothic 500、14/20px、字距 1.7px。深潛原型未見同款頂層頁尾。
- 頁尾連結繼承全站中英文字體順序。中文導覽字距為 0，英文導覽在清單或連結標記 `lang="en"`，由 `:lang(en)` 套用導覽字距。版權文字仍使用 0 字距。
- 與頁首一致，全部連結預留 4px 間距及 2px 底線，僅目前頁面顯色。只有具備 `href` 的連結在 Hover 時使用 Text/Accent，停用項目維持 Text/Secondary。
- 暫定 RWD 建議方案為 60rem 以下（含）依品牌、導覽、版權順序堆疊，導覽自然換行，不調換焦點順序。

## 共用介面元件（TASK 003-C）

根目錄的 [components-preview.html](../components-preview.html) 僅供開發驗收，不列入正式導覽或頁面數。TASK 008 發布前確認排除方式。直接以瀏覽器開啟即可，不依賴首頁樣式或 JS。展示頁的跳轉只在頁內示範，按鈕沒有業務操作。

### 按鈕

- Explore（1:32）使用 `.btn.btn--explore`，216 × 56px、水平內距 24px、圓角 8px、1px Border/Focus。文字 Noto Sans TC 700、16/24px，↗ 是原始文字。MCP 截圖的底色與文字皆為黑色，實作按節點綁定的 `--color-action-primary-bg` 和 `--color-action-primary-fg` 解析。未見獨立 Hover 或 Disabled 變體，鍵盤焦點沿用全站樣式。
- Tech（21:243）使用 `.btn.btn--tech` 加 `.btn--primary`、`.btn--secondary` 或 `.btn--ghost`。184 × 48px，10px 切角，文字與 16px 圖示框之間為 `--space-8`。圖示透過 CSS 背景載入，保留 `.btn__icon` 以呈現方向箭頭與狀態裝飾。
- 12 種狀態的節點與色彩見下方 Tech Button 狀態表。各組第一顆可用滑鼠測 Hover、Tab 測 Focus、Shift+Tab 反向驗證。第二顆為原生 Disabled，略過焦點且不變色。Ghost 僅 Default、Hover 顯示兩側刻線；Focus 換為完整切角外框，Disabled 無刻線。狀態色使用 `--color-action-*`，按鈕尺寸不隨狀態改變。
- Explore 目前僅支援有有效目的地的探索連結與全站鍵盤焦點。未取得 Figma 規格前，不提供專屬 Hover 或 Disabled 外觀。
- Tech 必須包含 `<span class="btn__icon" aria-hidden="true"></span>`。省略時會失去箭頭及其間距、Ghost 角落刻線與切角焦點框，文字位置也會改變。此時仍有全站焦點外框。
- 操作用 `<button type="button">`，停用時加上 `disabled`。導覽用 a。停用的 Tech 連結必須移除 `href`，加上 `role="link" aria-disabled="true"`，不加 tabindex 或跳轉事件。僅設定 aria-disabled 無法阻止跳轉。
- 強制色彩模式（`forced-colors: active`）保留系統配色，隱藏裝飾箭頭與切角底板，以實線框標示可用按鈕、虛線框與 GrayText 標示停用。可用 Tech 移入時加底線，鍵盤焦點採 2px Highlight 外框並外移 4px。HTML 仍須保留圖示結構。

### 卡片、標籤與區塊標題

- Planet Card V2（67:180）使用 `.planet-card`。最大寬度 384px，參考高度 424px，依文字自然撐高。圖像 67:181 等比裁切至 384 × 220，下緣 67:182 在最後 52px 漸變至 `--color-surface-card`。卡片使用 `--radius-12`、`--color-border-subtle`、水平內距 `--space-24`、內容間距 `--space-8`。標題 24/30px、字距 0.6px，觀測環境 14/24px Medium，描述 16/24px Text/Secondary，導覽使用 Ghost。
- Badge 使用 `.badge`，取自星球類型 67:186 與任務卡 56:267（正式實例 56:291、56:302、56:313）。使用 Text/Accent、Caption 14/20px Regular，以「進行中」「可接取」等文字表達，不另加膠囊底色或狀態。
- Section Title 使用 `.section-title`，參考 67:145、67:156、21:195、12:130、29:174。靠左排列，英文標籤 Science Gothic 500、14/20px、`--letter-spacing-caption-tracking`、Text/Accent。中文標題 Noto Sans TC 700、40/50px。標題與可選描述共用 8px 間距（12:130、29:174），描述 16/24px、Text/Secondary。首頁 67:148 是獨立描述，距標題 14px，由首頁及展示頁各自設定。
- 暫定窄螢幕策略為展示欄堆疊、按鈕換行、卡片依容器縮放。正式手機設計與星球檔案連結待確認。

### HTML 用法

```html
<a class="btn btn--explore" href="#planet">探索更多 ↗</a>
<button class="btn btn--tech btn--primary" type="button">
  檔案預覽<span class="btn__icon" aria-hidden="true"></span>
</button>
<span class="badge">進行中</span>
<div class="section-title">
  <p class="section-title__label" lang="en">FEATURED PLANETS</p>
  <h2 class="section-title__heading">探索未知星球</h2>
</div>
<article class="planet-card" id="planet">
  <div class="planet-card__media">
    <img class="planet-card__image" src="assets/images/planet-nova-07.png" alt="NOVA-07 的深藍海洋與冰白雲層">
  </div>
  <div class="planet-card__body">
    <div class="planet-card__heading">
      <h3 class="planet-card__title">NOVA-07</h3>
      <span class="badge">冰穹星</span>
    </div>
    <p class="planet-card__environment">觀測環境｜冰冷海洋</p>
    <p class="planet-card__description">深藍海洋覆蓋的冰冷世界，海床下傳來規律而微弱的訊號。</p>
    <a class="btn btn--tech btn--ghost" role="link" aria-disabled="true">
      查看星球檔案<span class="btn__icon" aria-hidden="true"></span>
    </a>
  </div>
</article>
```

### Figma MCP 素材紀錄

| 來源節點 | 用途 | 本機路徑 |
| --- | --- | --- |
| [67:181](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=67-181) | 星球圖像 | `assets/images/planet-nova-07.png` |
| [21:303](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=21-303) | Ghost 刻線（21:311 共用） | `assets/icons/tech-corners.svg` |
| [21:307](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=21-307) | Ghost 箭頭 | `assets/icons/arrow-up-right.svg` |
| [21:249](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=21-249) | Primary 箭頭 | `assets/icons/arrow-up-right-dark.svg` |
| [21:278](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=21-278) | Secondary 箭頭 | `assets/icons/arrow-up-right-light.svg` |
| [21:271](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=21-271) | 停用箭頭 | `assets/icons/arrow-up-right-muted.svg` |

## Figma Local Variables 對照

共 55 項。Primitive 保留原始色值，Semantic 依照 Figma Alias 引用前者。CSS 以 `css/variables.css` 為準。

### 色彩與間距 · Dark｜Primitive

| Figma 名稱 | 原值或別名來源 | CSS Token | CSS 值 |
| --- | --- | --- | --- |
| Neutral/950 | #090B18 | `--color-neutral-950` | `#090B18` |
| Neutral/900 | #101227 | `--color-neutral-900` | `#101227` |
| Neutral/800 | #151831 | `--color-neutral-800` | `#151831` |
| Neutral/750 | #1D2040 | `--color-neutral-750` | `#1D2040` |
| Neutral/700 | #36395A | `--color-neutral-700` | `#36395A` |
| Neutral/050 | #F5F2FF | `--color-neutral-050` | `#F5F2FF` |
| Neutral/200 | #C4C2D9 | `--color-neutral-200` | `#C4C2D9` |
| Neutral/400 | #9C9BB8 | `--color-neutral-400` | `#9C9BB8` |
| Primary/300 | #B8A6FF | `--color-primary-300` | `#B8A6FF` |
| Primary/500 | #8F7CDB | `--color-primary-500` | `#8F7CDB` |
| Primary/100 | #E8E1FF | `--color-primary-100` | `#E8E1FF` |
| Primary/700 | #5B4A9E | `--color-primary-700` | `#5B4A9E` |
| Primary/900 | #251E42 | `--color-primary-900` | `#251E42` |
| Feedback/Success | #79E2B4 | `--color-feedback-success` | `#79E2B4` |
| Feedback/Warning | #FFD48C | `--color-feedback-warning` | `#FFD48C` |
| Feedback/Danger | #FFA6B7 | `--color-feedback-danger` | `#FFA6B7` |
| Feedback/Info | #A6CCFF | `--color-feedback-info` | `#A6CCFF` |

### 語意色彩 · Dark｜Semantic

| Figma 名稱 | 原值或別名來源 | CSS Token | CSS 值 |
| --- | --- | --- | --- |
| Surface/Canvas | Neutral/950 | `--color-surface-canvas` | `var(--color-neutral-950)` |
| Surface/Section | Neutral/900 | `--color-surface-section` | `var(--color-neutral-900)` |
| Surface/Card | Neutral/800 | `--color-surface-card` | `var(--color-neutral-800)` |
| Surface/Raised | Neutral/750 | `--color-surface-raised` | `var(--color-neutral-750)` |
| Surface/Tinted | Primary/900 | `--color-surface-tinted` | `var(--color-primary-900)` |
| Text/Primary | Neutral/050 | `--color-text-primary` | `var(--color-neutral-050)` |
| Text/Secondary | Neutral/200 | `--color-text-secondary` | `var(--color-neutral-200)` |
| Text/Muted | Neutral/400 | `--color-text-muted` | `var(--color-neutral-400)` |
| Text/Accent | Primary/300 | `--color-text-accent` | `var(--color-primary-300)` |
| Border/Subtle | Neutral/700 | `--color-border-subtle` | `var(--color-neutral-700)` |
| Border/Focus | Primary/300 | `--color-border-focus` | `var(--color-primary-300)` |
| Action/Primary/Background | Primary/300 | `--color-action-primary-bg` | `var(--color-primary-300)` |
| Action/Primary/Foreground | Neutral/950 | `--color-action-primary-fg` | `var(--color-neutral-950)` |
| Status/Success | Feedback/Success | `--color-status-success` | `var(--color-feedback-success)` |
| Status/Warning | Feedback/Warning | `--color-status-warning` | `var(--color-feedback-warning)` |
| Status/Danger | Feedback/Danger | `--color-status-danger` | `var(--color-feedback-danger)` |
| Status/Info | Feedback/Info | `--color-status-info` | `var(--color-feedback-info)` |

### 色彩與間距 · Dark｜Spacing

| Figma 名稱 | 原值或別名來源 | CSS Token | CSS 值 |
| --- | --- | --- | --- |
| Spacing/8 | 8px | `--space-8` | `8px` |
| Spacing/16 | 16px | `--space-16` | `16px` |
| Spacing/24 | 24px | `--space-24` | `24px` |
| Spacing/32 | 32px | `--space-32` | `32px` |
| Spacing/48 | 48px | `--space-48` | `48px` |
| Spacing/64 | 64px | `--space-64` | `64px` |
| Spacing/96 | 96px | `--space-96` | `96px` |
| Spacing/120 | 120px | `--space-120` | `120px` |

### 字體排印 · Default

| Figma 名稱 | 原值或別名來源 | CSS Token | CSS 值 |
| --- | --- | --- | --- |
| Size/Caption | 14px | `--font-size-caption` | `0.875rem` |
| Line Height/Caption | 20px | `--line-height-caption` | `1.428571` |
| Size/Body | 16px | `--font-size-body` | `1rem` |
| Line Height/Body | 24px | `--line-height-body` | `1.5` |
| Size/Title | 24px | `--font-size-title` | `1.5rem` |
| Line Height/Title | 30px | `--line-height-title` | `1.25` |
| Size/Heading | 40px | `--font-size-heading` | `2.5rem` |
| Line Height/Heading | 50px | `--line-height-heading` | `1.25` |
| Size/Display | 64px | `--font-size-display` | `4rem` |
| Line Height/Display | 80px | `--line-height-display` | `1.25` |
| Family/ZH | "Noto Sans TC" | `--font-zh` | `"Noto Sans TC"` |
| Family/EN | "Science Gothic" | `--font-en` | `"Science Gothic"` |
| Numeric/Figure Style | tabular-nums | `--font-variant-numeric` | `tabular-nums` |

## 文字樣式

以下名稱省略共同前綴 `ORBITAL / `。字級、行高、字距以設計稿 px 表示，保留原始百分比字距。CSS 以預設 16px 換算 rem，行高為原始行高除以字級，不鎖定根字級。標題依內容語意選擇，視覺層級另定。等寬數字僅供數據元件選用。

| Style | 字體 | 字重 | 字級 | 行高 | 字距 |
| --- | --- | ---: | ---: | ---: | ---: |
| Caption/EN Tracking | Science Gothic | 500 | 14 | 20 | 2.4 |
| Caption/EN Navigation | Science Gothic | 500 | 14 | 20 | 1.7 |
| Caption/EN Footer | Science Gothic | 500 | 14 | 20 | 0 |
| Caption/ZH | Noto Sans TC | 400 | 14 | 20 | 0 |
| Caption/ZH Tracking | Noto Sans TC | 400 | 14 | 20 | 1 |
| Caption/ZH Action | Noto Sans TC | 700 | 14 | 20 | 0 |
| Body/ZH | Noto Sans TC | 400 | 16 | 24 | 0 |
| Body/ZH Tracking | Noto Sans TC | 400 | 16 | 24 | 2 |
| Body/ZH Label | Noto Sans TC | 400 | 16 | 24 | 1 |
| Body/ZH Emphasis | Noto Sans TC | 700 | 16 | 24 | 0 |
| Body/EN Figure | Science Gothic | 700 | 16 | 24 | 0 |
| Title/ZH | Noto Sans TC | 700 | 24 | 30 | 0 |
| Title/EN Card | Science Gothic | 700 | 24 | 30 | 0.6 |
| Title/EN Wordmark | Science Gothic | 700 | 24 | 30 | 3 |
| Heading/ZH | Noto Sans TC | 700 | 40 | 50 | 0 |
| Display/EN Hero | Science Gothic | 700 | 64 | 80 | 7 |
| Display/EN Figure | Science Gothic | 700 | 64 | 80 | 0 |
| Display/ZH | Noto Sans TC | 700 | 64 | 80 | 0% |
| Heading/EN | Science Gothic | 700 | 40 | 50 | 0% |

字重 regular、medium、bold 對應 400、500、700。字距 normal、card、label、nav、body-tracking、caption-tracking、wordmark、hero 依序為 0、0.6、1、1.7、2、2.4、3、7px。這些值取自樣式，並非獨立 Local Variables。

## Tech Button 狀態

元件集 21:243，每個變體 184 × 48px，使用向量切角，勿套用 Explore 的一般圓角。文字為 16px 粗體。一般邊框及刻線 1px，Focus 額外使用 2px Border/Focus 外框。表中顏色均取自元件綁定。

| Kind | State | Node | 背景 | 文字 | 邊框或刻線 | 焦點外框 |
| --- | --- | --- | --- | --- | --- | --- |
| Primary | Default | 21:244 | #B8A6FF | #090B18 | 無 | 無 |
| Primary | Hover | 21:251 | #E8E1FF | #090B18 | 無 | 無 |
| Primary | Focus | 21:258 | #B8A6FF | #090B18 | 無 | #B8A6FF |
| Primary | Disabled | 21:266 | #1D2040 | #9C9BB8 | #36395A | 無 |
| Secondary | Default | 21:273 | #101227 | #F5F2FF | #B8A6FF | 無 |
| Secondary | Hover | 21:280 | #251E42 | #F5F2FF | #B8A6FF | 無 |
| Secondary | Focus | 21:287 | #101227 | #F5F2FF | #B8A6FF | #B8A6FF |
| Secondary | Disabled | 21:295 | #101227 | #9C9BB8 | #36395A | 無 |
| Ghost | Default | 21:302 | 透明 | #B8A6FF | 刻線 #B8A6FF | 無 |
| Ghost | Hover | 21:309 | #251E42 | #B8A6FF | 刻線 #B8A6FF | 無 |
| Ghost | Focus | 21:317 | 透明 | #B8A6FF | 無 | #B8A6FF |
| Ghost | Disabled | 21:324 | 透明 | #9C9BB8 | 無 | 無 |

除 Primary 預設背景與前景外，以下狀態名稱為 CSS 延伸，並非 Figma Local Variables。未改色的欄位沿用預設，Focus 使用共用外框色。Ghost 只在 Default、Hover 顯示角落刻線。Disabled 共用文字色，僅 Primary 與 Secondary 顯示停用邊框。

| CSS 延伸 | 引用 |
| --- | --- |
| `--color-action-primary-bg-hover` | `var(--color-primary-100)` |
| `--color-action-primary-bg-disabled` | `var(--color-surface-raised)` |
| `--color-action-secondary-bg` | `var(--color-surface-section)` |
| `--color-action-secondary-fg` | `var(--color-text-primary)` |
| `--color-action-secondary-border` | `var(--color-border-focus)` |
| `--color-action-secondary-bg-hover` | `var(--color-surface-tinted)` |
| `--color-action-ghost-bg` | `transparent` |
| `--color-action-ghost-fg` | `var(--color-text-accent)` |
| `--color-action-ghost-mark` | `var(--color-border-focus)` |
| `--color-action-ghost-bg-hover` | `var(--color-surface-tinted)` |
| `--color-action-focus-ring` | `var(--color-border-focus)` |
| `--color-action-disabled-fg` | `var(--color-text-muted)` |
| `--color-action-disabled-border` | `var(--color-border-subtle)` |

## 元件實值與布局規範

- 8pt 間距採數值命名，例如 `--space-24`。導覽 1:34 的 4px gap 符合既有例外，另設 `--space-4`。12、56、80、104px 留給個別區塊。
- 圓角 6、8、10、12px 分別取自 12:156、1:32、33:225、1:46。一般邊框 1px 與焦點外框 2px 取自元件。以上皆為直接設定值。

## 字體載入與斷行

- TASK 002-D 已批准 Google Fonts CDN。各頁依首頁在本機 CSS 前預連線至 `fonts.googleapis.com` 與 `fonts.gstatic.com`（後者使用 `crossorigin`），透過 CSS2 API 載入並設定 `display=swap`。不需本機字體檔。
- [Science Gothic](https://github.com/google/fonts/tree/main/ofl/sciencegothic) 依 Figma 英文樣式指定 `wght` 500、700，固定 `slnt` 0、`wdth` 100、`CTRS` 0。[Noto Sans TC](https://github.com/google/fonts/tree/main/ofl/notosanstc) 載入 400、500、700。兩者均採 OFL 授權。
- 保留字體順序 Science Gothic、Noto Sans TC、system-ui、sans-serif。載入期間或 CDN 無法連線時依本機可用字體顯示。透過瀏覽器 Rendered Fonts 檢查各語系實際使用的字體。
- 一般文字使用瀏覽器自然斷行。僅在個別元件出現長網址等無法自然換行的內容時，才局部設定特殊斷行。

## 暫定與缺少資訊

- 窄螢幕每側 16px 為暫定值。平板與手機的斷點、欄數、欄距、留白及字級待確認。
- 尚缺陰影規格及完整漸層方向，16px 圓角僅確認於元件展示區，暫不建立共用變數。
- 首頁 Hero 已採正式 V2 文案，SEO 描述為暫稿。

## TASK 005-F｜全站跨頁串接與整合驗收（2026-12-14）

以 1ae8153 為基準，六頁 69 個啟用連結（含 50 個共用連結）與流程 A–F 實測可達。144 組布局主內容均無水平溢出，20 組重現已排程的共用頁首頁尾溢出。無新增 P0、P1、P2，保留 PLANETS 完整檔案入口。詳見[整合驗收、測試限制與 TASK 006–008 清單](site-integration.md)。

## TASK 006-A｜JavaScript 功能規格與模組架構（2026-12-14）

以 005-F 靜態成果為基準，後續深潛互動採 V2 120:222、定位點 127:432 與原型起點 127:2326，保留 V1 歷史。網頁支援任意站序，原型限制不列為功能限制。新使用者從 LV.01、0 XP 開始，580 XP 僅供靜態展示。詳見[功能規格、事件流程與驗收條件](functional-spec.md)。本次僅建立規格，006-B 至 F 尚未實作。

## TASK 006-B｜手機導覽與模組入口（2026-12-14）

基準 2d17057。六頁以 type="module" 載入 js/main.js，由入口匯入 js/modules/navigation.js 的 initNavigation。模組查詢共用導覽、檢查開關與目標、綁定事件並以 data-nav-ready 防重入。DEEP DIVE 缺少共用導覽即略過。元件展示頁仍無此腳本。

五頁 .site-nav 依序放品牌、原生 button[data-nav-toggle]、#primary-menu[data-nav-menu]。容器以 lang="en" 包住左右兩份清單，四個連結各一份。桌面容器用 display: contents，Grid 將品牌置中，兩側可在字級放大時換行。保留原有 aria-current，詳細頁 PLANETS 使用 location。

CSS 與 matchMedia 沿用 (max-width: 46rem)，預設 16px 時含 736px。手機頂列品牌字級暫以 9vw 為上限，避免與 44 × 44px 開關相撞。開關使用現有色彩、焦點框及 CSS 線條，強制色彩用 ButtonText。開啟顯示叉號，連結列自然撐高頁首，不鎖捲動。HTML 預設隱藏開關、顯示連結，事件綁定後才收合。停用腳本或匯入失敗仍可導覽。

「主選單」以 aria-controls 指向 primary-menu，aria-expanded 對應手機開合。開啟留焦開關，Tab 到 HOME，Shift+Tab 返回。再次按下、Esc 或選取連結收合，Esc 回開關。hidden 移除收合項目的鍵盤焦點，不取消原生連結事件。切至桌面清除展開狀態，若焦點原在開關則移至 HOME。回手機預設收合，若焦點原在連結群組則移至開關。

### 本機 HTTP 驗收

- 無頭 Chrome 158，http://127.0.0.1:18763。五頁 × 1440、1280、1024、768、737、736、735、390、320px × 根字級 16／32px × 一般／forced-colors，共 180 組。檢查開關、可見項目、邊界與重疊，手機含開合。未見頁首水平溢出或重疊。16px 桌面頁首高 80px，品牌依扣除捲軸的內容寬度置中。
- 五頁 390px 實測點擊、重複初始化、Tab、Shift+Tab、Enter、Space、Esc、焦點、目前頁面與重載。跨 737／736px 測焦點轉移。25 個品牌及主導覽連結逐一以 Enter 跳轉成功。合成 Ctrl／Cmd 點擊確認未取消預設事件。320px 停用 JS 時五頁連結可見並可前往 GALAXY。另刻意提供缺少匯出的模組，五頁均保留回退導覽，僅此故障測試出現預期匯入例外。
- 六頁模組載入正常，PLANETS 完整檔案可達。深潛三錨點在 1440px 時落於約 72px，展示頁可開啟。正常測試未見新增執行例外或請求失敗。未做逐像素比較、實機觸控、跨瀏覽器、讀屏或實際 Cmd 開分頁測試。
- TASK 007 已處理手機頁首焦點順序、英文標記及本輪頁首溢出。正式手機布局、品牌字級上限、讀屏與放大驗收、既有頁尾溢出仍待處理。GALAXY V2 與網址預篩見[功能規格](functional-spec.md)，本次未開發。

## TASK 006-C｜PLANETS 搜尋、類型與網址預篩（2026-12-14）

基準 c37b303，沿用 21:170 的靜態卡片與素材。main.js 在共用導覽初始化後只於 #archive-index 存在時動態匯入 planet-filter.js。核對控制項、資料關聯與卡片後綁定事件，啟用搜尋與篩選並標記 data-filter-ready。停用 JS 或模組失敗時維持三張卡與原生連結。

- data-planet-id 對應 nova-07、elysia、veran。data-filter-type 對應 all、ice-ocean、volcanic、rocky。代號、中文星名與中英文星系名任一子字串符合後再取類型交集。選中項加底線及 aria-pressed，筆數變動才更新 role="status"。
- 使用限定在索引內的 hidden 隱藏卡片，沿用 384px 上限。零筆顯示「未找到符合條件的星球。」與「試著更換搜尋關鍵字或星球類型。」零筆及其他有效條件共用同一個 Tech 清除按鈕，清除後焦點回搜尋框。NOVA-07 預覽獨立，另兩個入口維持停用。
- planet 有效時精確預選一筆，輸入框顯示代號，類型為全部。修改文字後改用子字串比對。一般編輯不改網址，重載仍依網址。清空輸入或按清除以 replaceState 移除 planet，保留其他參數與 hash。空值、未知或缺少參數均顯示三筆。

### 驗收

無頭 Chrome 158，http://127.0.0.1:18763。1440、1280、1024、768、390、320px × 16／32px 根字級 × 一般／forced-colors × 三筆、單筆、零筆共 72 組。索引與主內容未測得水平溢出，卡片寬度、空結果及筆數符合預期。

23 組搜尋與類型案例通過。另測 Tab、Shift+Tab、Enter、Space、重複初始化、隱藏卡片焦點、清除回焦與模擬中文組字。三個有效 ID、空值、未知值、原生錨點、修改與重載、清除保留 ref 及 hash 通過。返回快取還原 amber 與 VERAN，前進可回詳細頁。六頁載入、五頁手機選單展開、預覽與返回索引、完整檔案及深潛入口正常。正常流程未見新增執行或請求錯誤。停用 JS 及模擬模組缺少匯出皆保留靜態卡片。

未驗證實體中文輸入法、讀屏播報、實機觸控或跨瀏覽器。正式 RWD、搜尋字級 9cqi 上限與既有頁尾放大溢出仍留 TASK 007。

## TASK 006-D｜GALAXY 星系切換與跨頁入口（2026-12-14）

基準 5922528。透過 Figma MCP 唯讀核對 [V2 完整頁 139:278](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=139-278) 與[三態總覽 139:153](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=139-153)。V1 紀錄保留。139:296 航圖與 139:159、139:205、139:244 星球的 Figma imageHash 分別符合本機 galaxy-atlas、planet-nova-07、planet-elysia、planet-veran 原 PNG 的 SHA-1。網頁沿用既有 WebP、定位 SVG 與 Tech 圖示，無新下載。

139:361 詳情區桌面高 704px，頂端留白 48px，面板起點 152px，底部 56px。面板 1200 × 496px，圖片欄 600px，保留漸層。右欄摘要至少兩行，兩列操作間距 20px，列內間距 16px。Tech 按鈕 184 × 48px，允許換行增高。三態第二列均為 Ghost「查看星系索引」至 #system-index 及開放提示。三張索引卡不變。

|狀態|觀測環境|第一列操作|提示|
|---|---|---|---|
|139:154 UMBRA|冰冷海洋|查看星球詳情 → planet-detail.html，星球資料庫 → planets.html?planet=nova-07#archive-index|完整星球檔案已開放|
|139:200 CINDER|熔岩裂谷|查看星球檔案 → planets.html?planet=elysia#archive-index|完整詳細頁尚未開放|
|139:239 AMBER|金色高原|查看星球檔案 → planets.html?planet=veran#archive-index|完整詳細頁尚未開放|

main.js 僅於 .galaxy 載入 galaxy.js。三個 button 的 data-system-id 為 umbra、amber、cinder，核對 DOM 及資料成功後解除 disabled，以 data-galaxy-ready 避免重複初始化。data-system-code、data-system-environment、data-primary-label 分別標記代號、環境和主按鈕文字。選取後更新 aria-pressed、圖示框線及名稱底線，僅圖例 role="status" 播報目前星系。焦點留在觸發點，不跳至詳情。圖示 36px 加四邊 4px 命中範圍，窄版圖下名稱同屬該按鈕。

### 驗收與修正

- 無頭 Chrome 158，本機 http://127.0.0.1:18763。1440、1280、1024、768、390、320px × 根字級 16／32px × 三態 × 一般／forced-colors，共 72 組。初測 1024、1280 標題容器攔截黯霧點，調整對齊並讓指標穿透非互動覆層。另補回底部 8px。回測按鈕與圖示各九點命中、標題與圖例邊界、主內容及面板寬度，未見遮擋或水平溢出。1440／16 三態面板均為 1200 × 496，區塊高 704。
- 滑鼠雙向輪選、重選、無效 ID、重複初始化、Hover、Tab、Shift+Tab、Enter、Space、可見焦點、隱藏 Secondary 跳過、圖文與 alt、圖片解碼、狀態及目的地通過。A–F 實測可達詳細頁與深潛、三種單筆預篩、完整檔案、三態索引及清除。返回快取保留 CINDER，前進回 ELYSIA，重載航圖回 UMBRA。
- 006-C P2 實測 planets.html?planet=elysia&ref=galaxy#archive-index 輸入純空白後剩 ?ref=galaxy#archive-index，全部類型下三筆，重載仍三筆。模擬 replaceState 拋錯時可繼續搜尋、篩選與清除，顯示警告於 Console，網址仍含 planet，重載再次顯示 ELYSIA 一筆。
- 六頁載入、五頁手機導覽展開、PLANETS 搜尋與篩選正常。停用 JS 或模擬模組缺少匯出時保留預設詳情、三個原生目的地與三卡，模組失敗時手機導覽仍可用。正常流程未見新增執行例外或請求失敗。未做實機觸控、讀屏、跨瀏覽器、逐像素比對、複製網址或開新分頁測試。TASK 007 續驗窄版定位辨識與放大排版。

## TASK 006-E1｜DEEP DIVE V2 生物觀測（2026-12-14）

基準 2a8f404。Figma MCP 唯讀查核 [V2 120:222](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=120-222)、[連續場景 120:261](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=120-261) 與 [127:432 元件集](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=127-432)。沿用 V1 五張背景、交疊遮罩、探針及裝飾前景。四個變體以 SVG 匯出，勾記已轉向量。按鈕皆為 44 × 44px，Hover、Focus 匯出圖因柔光為 49 × 49px，置中且不攔截點擊。

|來源|本機相對路徑|呈現|
|---|---|---|
|[127:375](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=127-375)|`assets/icons/species-hotspot-default.svg`|Default 掃描點|
|[127:389](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=127-389)|`assets/icons/species-hotspot-hover.svg`|Hover 柔光及名稱底線|
|[127:403](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=127-403)|`assets/icons/species-hotspot-focus.svg`|Focus 鍵盤外框|
|[127:417](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=127-417)|`assets/icons/species-hotspot-observed.svg`|Observed 綠色勾記，保留焦點框及重開能力|

近景稜帆藻、迴光鰩、主要鐘脈群體各由 .dive-species 包住原圖與 data-species-id 按鈕。定位中心依圖片外框換算比例，1440px 時三個按鈕左上角相對場景約為 (1252,1282)、(905,1840)、(1086,2840)，對應 120:323、326、329。圖片層不攔截指標。窄版改用一般文流，清除桌面偏移，名稱上方預留放大行距。

資訊／收藏稿分別為稜帆藻 127:708／127:1713、迴光鰩 120:423／127:1552、鐘脈群體 127:869／127:1874。原稿頁眉 ORBITAL / SPECIES DATABASE 後補任務要求的 SPECIES ANALYSIS。單一原生 dialog 在桌面為 880 × 520px，圖片區 320 × 352px，欄距 32px。容器 56rem 以下含臨界值改單欄，視窗最高為可視高度扣 32px，內容可捲動。開啟時鎖背景捲動，關閉、返回探索及 Esc 共用 close 事件恢復焦點與原捲動位置。觀測及收藏只留在目前文件記憶體，重新載入歸零。

[127:2326 起始畫面](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=127-2326) 的舊提示 127:2391 已隱藏。依 127:2399 將 HUD 放入 72px 頂列右側，280 × 48px，進度條 280 × 4px，固定 0/3。站點面板 458 × 232px，三顆 Tech Primary 皆 disabled，維持「尚未採樣」。ResizeObserver 更新頂列高度供站點與鍵盤定位使用，72rem 以下含臨界值沿用 static 頂列，站點不扣頂列高度。006-B P2 已將品牌 Grid 與手機字級限制在 .site-nav 內。桌面導覽焦點順序仍留 TASK 007。

### 驗收與限制

- 本機 http://127.0.0.1:18763，無頭 Chrome 158，高 900px。1440、1280、1024、768、390、320px × 根字級 16／32px × 一般／forced-colors 共 24 組，每組開啟三種生物，共 72 次。初測窄版殘留桌面座標及放大名稱碰觸站點面板，修正後重跑。頁寬、按鈕九點命中、名稱與站點面板邊界、三站錨點、Dialog 範圍與按鈕可達性、關閉回焦與 scrollY 檢查通過。1440／16 場景高 3180px，三個視窗均為 880 × 520px。另抽查桌面浮光帶、迴光鰩視窗及 320／32 浮光帶截圖。
- 另測滑鼠、Enter、Space、Hover、Focus、已觀測勾記、圖片解碼與文案、Tab／Shift+Tab、背景點擊／聚焦／滾輪、三種關閉、連按重開、無效 ID、模擬 showModal 失敗。三種收藏可分別保留，重送相同值無重複，取消迴光鰩後仍有三筆觀測與兩筆收藏。重載兩集合皆空。
- 五頁品牌於 1440、390、320px 檢查，手機選單可開。GALAXY 三態至 PLANETS 對應預篩、搜尋與類型交集、詳細頁與深潛往返正常。停用 JS 或模擬深潛模組匯入失敗時，定位點隱藏，三站錨點與返回詳細頁仍可用。正常流程未見新增執行例外或請求失敗。未做跨瀏覽器、實機觸控、讀屏、逐像素比對或逐組鍵盤全流程。

## TASK 006-E2｜聲紋採樣與任務判定（2026-12-14）

基準 4a1de2a。Figma MCP 唯讀核對 [DEEP DIVE V2](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=120-222) 的 127:1032、127:1162、127:1292、127:1422 及 [MISSIONS 56:95](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=56-95)。沿用原有場景、任務封面與 Tech 按鈕，無新素材。四個 HUD 畫面只示範筆數，站序自由。

三顆 data-station-id 按鈕在初始化成功後啟用。頂列文字、progress、按鈕及站點文字由同一快照更新。完成後原生 disabled，顯示「已完成採樣」及「已採樣」。未啟用腳本時保持停用。

- [127:2104](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=127-2104) 的 127:2178 與 [120:496](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=120-496) 的 120:674 共用 480 × 264px 採樣提示，顯示實際站名、筆數與「繼續探索」。
- [120:569](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=120-569) 的 120:686 為 560 × 460px 完成提示。第三站直接切換同一 dialog 的文案及操作，合併末站、3/3、+300 XP、深淵回聲條件已達成與暫存限制。Ghost 連至 missions.html#history。E3 尚未啟用正式成就，F 前此連結無法帶入深潛紀錄。
- 窄版與放大時允許換行及視窗內捲動。兩種 dialog 互斥，背景鎖定。Esc 或繼續探索關閉後回到本站 tabindex="-1" 標題，用 preventScroll 與原 scrollY 保持位置。生物視窗仍回觸發點。若採樣視窗開啟失敗，本站 role="status" 提供文字回饋，合法採樣仍保留。
- 任務看板 56:131 改顯示實際進度，ELYSIA、VERAN 暫未開放。56:236 的個人紀錄以獎勵推導，初始為空。原 2091 範例未匯入。FIELD NOTES 標為故事手記。56:140、56:155、56:223 加註示意資料，580 XP 不計入個人資料。

### 驗收及限制

1. Node 24 執行 `node --test tests/exploration.test.mjs`，9 項通過。包含六種站序、連續重送、原子通知、非法事件、巢狀唯讀資料、收藏回歸、本機日期跨午夜及回撥。Node 提示未指定模組類型並自動解析為 ES Module，未變更環境設定。
2. 無頭 Chrome 158，http://127.0.0.1:18763，高 900px。深潛及 MISSIONS 各 1440、1280、1024、768、390、320px × 16／32px 根字級 × 一般及 forced-colors，共 48 組。初次 390px 檢查出現初始化警示，改為等待動態模組就緒再跑完整矩陣，均通過。檢查主內容寬度、三站錨點、進度、視窗邊界與操作可達性、停用及回焦、定位點中心命中、任務卡與空紀錄。1440／16 兩種視窗尺寸符合上述基準。
3. 另以瀏覽器跑六種順序與連點，均為兩次成功提示及一次完成提示、一筆 300 XP。測試 Enter、Esc、背景滾輪與焦點、兩種視窗互斥、模擬 showModal 失敗、無 JS 及模組失敗回退。六頁正常載入，只有正式詳細頁初始化新增每日紀錄。手機導覽、三種 GALAXY 預篩、PLANETS 搜尋與類型交集、詳細頁往返、觀測與收藏通過。正常流程未見新增執行例外或請求失敗。
4. MISSIONS 另在測試文件送出採樣及每日事件，核對 0–3 站、今日 1/1、任務名稱、日期、目標、XP 及新到舊排列。正式入口仍從空紀錄開始。未驗證跨頁保存、重載續做、跨文件每日防重複、多分頁同步、實機觸控、跨瀏覽器、讀屏或逐像素比對。

## TASK 006-E2-FIX｜生物定位點外觀精簡（2026-12-14）

依使用者核准，網站定位點只呈現 Default、Hover、Focus Visible。觀測後維持原紫色掃描圖示與透明度，離開滑入及鍵盤焦點即回 Default。E1 的 Observed 覆蓋 Hover／Focus 問題已解決。保留 observedSpeciesIds、data-observed、無障礙已觀測文字及視窗內辨識狀態。Figma 127:432 原始四態未修改，127:417 的 species-hotspot-observed.svg 保留至 TASK 008 整理。

本機 HTTP、無頭 Chrome 158，1440 與 390px × 一般及 forced-colors × 三種生物，共 12 組通過。核對 44 × 44px、觀測前後圖示及透明度、焦點外框、重開不重複記錄、收藏與取消、關閉回焦與 scrollY。未請求 Observed SVG。核心測試 9／9 通過。

## TASK 006-E3｜探索員 XP、等級與成就（2026-12-14）

基準 5dc4839。Figma MCP 唯讀核對 [MISSIONS 56:95](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=56-95)、[PROFILE 56:140](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=56-140) 與 [ACHIEVEMENTS 56:155](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=56-155)。保留 EXPLORER #007、五張等級卡、三張成就卡及 96 × 96px 原始 SVG。56:159、56:176、56:198 分別沿用 first-contact.svg、abyss-echo.svg、three-worlds.svg。沒有新增素材。

- 初始為見習觀測員、LV.01、0 項任務、0 / 200 XP，距 LV.02 差 200。依 0、200、500、1,000、1,800 XP 切換見習觀測員、軌道巡查員、星域調查員、深空領航員、星際開拓者。data-level 對應目前等級，僅一張有 aria-current="step"、紫色外框和稱號底線。累計 XP 與本級跨度分列，滿級後顯示累計總額、已達最高等級及滿格進度條。
- 三張 data-achievement-id 卡初始分別為 0/1、0/3、0/3，合計 0/3。核准以首次成功採樣解鎖「初次接觸」，替換原稿模糊的觀測說明。未解鎖與進行中顯示進度，已解鎖才建立具 datetime 的 time。故事手記保留世界觀日期，收藏仍標示示意資料。PROFILE 和成就不再帶入 580 XP 或 2091 年範例。
- [DEEP DIVE V2 120:222](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=120-222) 沿用單一採樣視窗。首站依 127:2104 補初次接觸通知，桌面自然增高到 480 × 304px。第二站 120:496 維持 480 × 264px。第三站 120:569 為 560 × 460px，顯示 +300 XP 與深淵回聲解鎖。無額外視窗、獎勵或定位點徽章。

### 驗收

1. `node --test tests/exploration.test.mjs tests/progress.test.mjs` 共 33 項通過，含原 9 項與新增 24 項。涵蓋 18 個 XP 測值、六種站序、首次採樣同次提交與日期、跨日、重送、非法事件、唯讀快照及回填不重播。
2. 無頭 Chrome 158，本機 http://127.0.0.1:18763，高 900px。兩頁各測 1440、1280、1024、768、390、320px × 根字級 16／32px × 一般／forced-colors，共 48 組。驗證主內容寬度、等級卡、進度條、成就日期、三次採樣提示及操作可達性。未測得主內容水平溢出。採樣視窗背景鎖定、Esc、繼續探索、關閉回焦、原捲動位置及開窗失敗文字回退另測通過。
3. MISSIONS 測試文件以實際核心事件與可控日期產生快照，覆蓋 0、300、400、500、1,000、1,800、2,500 XP，另驗證每日單筆 100 XP 與 pageshow 重繪。同步核對任務數、歷史及三項成就，三境行者維持最多 1/3。正式初始化未加入測試資料。
4. 回歸六頁載入、五頁手機導覽、三種星系入口、資料庫搜尋篩選與預篩、深潛往返、觀測及收藏。定位點 1440／390px × 兩模式 × 三生物共 12 組通過，未請求綠勾圖示。停用 JS 或模組失敗時保留初始進度、空徽章狀態及停用採樣。正常流程未見非預期執行例外或失敗請求。

尚未執行實機觸控、跨瀏覽器、讀屏及逐像素驗收。記憶體依文件分開，進入新的 MISSIONS 文件不會沿用深潛頁的 XP 與成就。跨頁同步及重載保存待 006-F，詳見[功能規格](functional-spec.md)。

## TASK 006-F｜收藏、歷史與本機探索紀錄（2026-12-14）

透過 Figma MCP 唯讀核對 [MISSIONS 56:95](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=56-95) 的個人進度 56:140、成就 56:155、收藏 56:223、歷史 56:236，以及 [DEEP DIVE V2 120:222](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=120-222) 連續場景、採樣與收藏畫面。保留原稿、配色與素材。

- 收藏原稿的星球及生物範例改為 0–3 張實際生物卡。依主動收藏順序使用 species.js 英中名稱、透明圖、NOVA-07、棲地和取消按鈕。移除後優先回焦相鄰操作，最後一筆改回「前往深潛探索」。空面板顯示「尚未收藏任何生物」及探索說明。FIELD NOTES 仍為故事手記。
- 三頁新增文字狀態與失敗重試，深潛資訊窗內也可操作。首次讀取異常不宣稱零進度。採樣完成保存後可直接查看探索紀錄，已觀測定位點保留紫色三態。狀態文字預留四字寬度，修正窄版末站採樣後因換行改變造成的捲動偏移。
- 個人探索進度增加低強調 Ghost 重置入口。原生 dialog 說明清除範圍、不可復原與當日可重新領獎，預設聚焦取消，Escape 與取消均不清除資料，關閉回焦入口。沿用 Tech Button、卡片與深潛視窗樣式。以上功能補充未回寫 Figma。

Chrome 158 無頭模式三頁共 72 組布局重測通過。未執行實機、跨瀏覽器、讀屏或逐像素比對。詳見[整合驗收](site-integration.md)與[儲存合約](functional-spec.md)。

## TASK 006-F-FIX｜探索世代與錯誤回退（2026-12-14）

- P1 已修正。網站重置改以單次寫入替換為新世代空快照。成功後原有重置視窗及回焦流程保留，跨頁換代關閉舊採樣提示，清除舊收藏重試意圖。v2 儲存外層與 v1 遷移詳見[功能規格](functional-spec.md)。
- P2 收藏區在首次讀取失敗或等待初始化時顯示「收藏紀錄尚未載入」。讀取成功後依收藏數顯示空面板或生物卡。上次有效內容可供閱讀，錯誤提示標明尚未同步。
- P2 重試期間停用按鈕，重新確認世代。非預期例外會記錄錯誤並提示無法確認結果，結束後恢復操作。未更動 Figma、素材、CSS 或定位點三態。

## TASK 006-G｜全站互動整合驗收（2026-12-14）

延用既有視覺及素材。詳細頁首次儲存恢復後，手動重試可重新判定符合資格的每日任務。深潛視窗保留當次採樣的站點與通知，同世代另一頁採樣時同步目前進度，換代關窗。

144 組主內容均無水平溢出，五個一般頁面在 320px、32px 兩種色彩下共 10 組仍有既有 Footer 溢出，交 TASK 007。詳見[最終功能驗收及交接](interaction-integration.md)。
