# ORBITAL｜TASK 006-A JavaScript 功能與模組規格

2026-12-14 · Phase 01 · 靜態基準 `185026f0a010a04c0151d724256946e437d57563`

本文件定義後續開發及驗收條件。現況見[設計規格](design-spec.md)與[六頁整合驗收](site-integration.md)。006-A 僅產出文件。以下功能需求已確認，模組名稱、內部 ID、儲存格式及失敗處理為實作規劃，尚未裁定的產品行為列於末節。

## 1. 範圍與設計來源

保留六頁相對路徑、一般頁首與頁尾、PLANETS「查看完整檔案」、詳細頁 PLANETS 分類及深潛專屬導覽。首頁不新增任務事件。保留原生捲動、錨點與上一頁行為。使用原生 ES Modules、HTML 與 CSS，無框架、動畫、後端或額外依賴。

依 [ORBITAL](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL) Figma MCP 唯讀查核。V1 52:621、46:309 保留為既有靜態實作及歷史。後續互動採 [V2 120:222](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=120-222)，即使圖層名稱仍有「待確認」。原型按鈕串接不完整已接受，無須修補 Figma，驗收以網頁為準。

|對象|實際圖層與規格|
|---|---|
|[原型起點 127:2326](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=127-2326)|1440 × 900，127:2327 場景視窗 1440 × 828。120:261 連續場景 1440 × 3180。127:2381 固定頂列 1440 × 72 內含 127:2399 HUD 280 × 48，起始 0/3。|
|[定位點元件 127:432](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=127-432)|127:375 Default、127:389 Hover、127:403 Focus、127:417 Observed 均為 44 × 44。起點群組 127:2371 內三個紫色方形掃描點依序為 127:2372、127:2375、127:2378。|
|生物資訊／收藏後|稜帆藻 127:708／127:1713，迴光鰩 120:423／127:1552，鐘脈群體 127:869／127:1874。資訊面板 880 × 520（如 120:643），含影像、中英文名、星球、棲地、辨識狀態、描述與收藏操作。|
|採樣與任務|120:350 浮光帶預設，120:709、716、723、730（同屬 120）為 184 × 48 Tech 狀態參考。127:1032、127:1162、127:1292、127:1422 展示 0 至 3 站。127:2104、120:496 為裂谷、浮光帶成功提示，120:569 為任務完成、+300 XP 與深淵回聲解鎖。|

尺寸為桌面稿。各畫面僅示範狀態，不能依畫面編號決定站序、進度或獎勵。窄版須容許換行與視窗內捲動，避免硬套畫布尺寸。

## 2. 開發順序與相依

後續由 `js/main.js` 作唯一入口，以 module 載入。按存在的根元素初始化一次，先讀取共用狀態再綁定及呈現。缺少某區塊時跳過該模組，保留其他功能。以下路徑相對於 js/。

|階段|模組|責任與輸入|
|---|---|---|
|006-B|modules/navigation.js|五頁共用頁首、開關、斷點與焦點。無探索資料相依。|
|006-C|modules/planet-filter.js|讀 data/planets.js 與 data/systems.js，控制 #archive-index 卡片及筆數。|
|006-D|modules/galaxy.js|使用相同資料與一組事件處理器同步航圖、詳情。|
|006-E1|modules/deep-dive.js、data/species.js、core/exploration.js|已完成三個定位點、dialog、收藏操作、HUD 與記憶體中的觀測及收藏集合。|
|006-E2|core/exploration.js、data/missions.js、modules/missions.js|統一狀態轉移、站點、任務與獎勵。deep-dive 送採樣事件，main 在正式詳細頁送造訪事件，missions 顯示任務與歷史。|
|006-E3|core/progress.js、modules/missions.js|純函式推導 XP、等級、進度與成就，回填 #profile、#achievements 及完成提示。|
|006-F|core/storage.js、core/exploration-session.js、modules/storage-status.js、modules/missions.js|已接入版本化保存、復原、同步、重置與 #collection。|

入口組裝資料、狀態及儲存介面並傳給頁面。頁面只送出意圖與讀取快照，不互相匯入。核心可讀靜態資料，不引用 DOM 或頁面模組。storage 只做讀寫與驗證，不發獎。資料檔靠 ID 關聯，不互相初始化。E2／E3 先以記憶體和測試快照驗證規則，跨頁及重載保證到 F 才完整。

## 3. 資料字典

穩定英文小寫 ID 採連字號，各類內唯一，跨類引用附類別。不用畫面順序、翻譯、檔名或 Figma ID 作儲存鍵。靜態 HTML 保留可閱讀內容，互動以 ID 對應既有節點，初始化時檢查對應關係。

|資料|欄位與來源|
|---|---|
|planets|id、code、nameZh、systemId、type、image、alt、detailHref。nova-07／NOVA-07 冰穹星／umbra／ice-ocean 冰洋，elysia／ELYSIA 熔炎星／cinder／volcanic 火山，veran／VERAN 維珊星／amber／rocky 岩質。圖片重用現有星球卡。只有 nova-07 有 planet-detail.html。|
|systems|id、nameEn、nameZh、description、planetId、environment。umbra 黯霧、cinder 赤燼、amber 琥珀。介紹及代表星球取自 galaxy.html #system-index。星球觀測環境依首頁為冰冷海洋、熔岩裂谷、金色高原。|
|站點|沿用 deep-dive.html 的 surface 冰潮裂谷 0 m、drift 浮光帶 280 m、vents 玄煙熱泉群 1,420 m。由調查任務列出有效站點 ID。|
|species|id、nameZh、nameEn、planetId、stationId、habitat、description、image、alt，取自 V2 資訊及現有圖鑑。prism-sail-algae 稜帆藻與 echo-veil-ray 迴光鰩定位於 drift，bellpulse-colony 鐘脈群體定位於 vents。定位站與棲地範圍分開。|
|missions|id、title、targetId、availability、repeat、rewardXp、stationIds。ice-echo 追查冰下回聲、lava-boundary 丈量熔流邊界、plateau-ruins 比對高原遺構、daily-file 每日瀏覽星球檔案。|

## 4. 事件、狀態與無障礙

統一介面規劃為 getSnapshot() 取唯讀狀態、dispatch(action) 送事件、subscribe(listener) 接收更新。事件先驗證來源、ID、開放狀態及是否重複，再建立下一份快照，推導進度，經保存介面提交後通知。結果區分已更新、無變化、拒絕及保存失敗。重繪、訂閱與讀檔不得發獎。選單、查詢、星系、暫時提示與焦點屬於頁面，不寫入探索資料。

### B｜手機導覽

006-B 已實作。CSS 與 matchMedia 均使用 `(max-width: 46rem)`，手機布局暫定。品牌、主選單開關、連結群組依序排列。桌面回手機若焦點在選單內則移至開關，手機回桌面若焦點在開關則移至 HOME。詳見[設計規格](design-spec.md)。

五頁保留原生 nav 與連結。只有事件成功綁定後才在手機版收合。開關用具名稱的 button，aria-controls 指向唯一導覽容器，aria-expanded 與實際顯示同步。收合時連結離開 Tab 序列。展開後焦點留在開關，下一次 Tab 進入第一個連結。再次按開關或選取連結關閉，保留連結預設跳轉。Esc 關閉並回開關。桌面斷點改變時清除展開狀態，顯示所有連結，焦點不得停在隱藏控制項。回手機預設收合。Logo 與操作順序依視覺排列。深潛不初始化此選單。

### C｜資料庫

006-C 已實作。js/data/planets.js 匯出 planets（id、code、nameZh、systemId、type、image、alt、detailHref），js/data/systems.js 匯出 systems（id、nameEn、nameZh、description、planetId、environment）。兩者皆為純資料陣列，006-D 可用 systemId 和 planetId 對應詳情、代表星球與預篩目的地。只有 NOVA-07 有詳細頁，其餘 detailHref 為 null。

初始化及重載時 URLSearchParams 讀取 planet，精確匹配小寫 ID nova-07、elysia、veran 時填入正式代號，類型為全部，結果一筆。未指定、空值或無效時顯示全部。保留 #archive-index 原生定位。使用者輸入後改用一般搜尋。修改類型或輸入含非空白字元的文字不新增歷史，也不改原參數。006-D 修正後，清空輸入、僅輸入空白或按清除時以 replaceState 移除 planet，其他參數與 hash 保留。若寫入失敗，保留當下篩選結果並警告，重載仍依原網址。原生返回快取沿用該頁狀態，重新建立文件則依網址初始化。

啟用既有搜尋與單選類型按鈕。input 即時更新查詢，首尾去空白、英文轉同一大小寫後，對代號、中文名、所屬星系中英文名稱任一欄做子字串比對。空字串匹配全部。結果須同時符合類型，全部不限制類型。以單一選取值更新 aria-pressed，隱藏不符卡片並同步可見筆數與禮貌播報。零筆顯示空結果及清除操作。清除同時恢復空查詢與全部，焦點回搜尋框。無有效網址參數時重新載入回三筆。#archive-preview 不參與計數或隱藏，保留 NOVA-07 完整檔案、返回索引及下潛路徑。

### D｜星系圖

006-D 已實作 [GALAXY V2 完整頁 139:278](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=139-278) 與[三種詳情總覽 139:153](https://www.figma.com/design/Dnh5ZEINs7dMrj3iztCCjm/ORBITAL?node-id=139-153)。main.js 動態載入 modules/galaxy.js。initGalaxy 依 data-system-id 查 systems.id，再用 planetId 查 planets.id，反查 systemId 一致後才啟用。detailHref 有值時顯示詳情主連結與資料庫次連結，否則主連結直達 006-C 預篩，次連結隱藏。觀測環境、開放提示與操作同步，保留 #system-index。

|詳情狀態|觀測環境|目的地|
|---|---|---|
|UMBRA 139:154|冰冷海洋|NOVA-07 詳情 `planet-detail.html`、資料庫 `planets.html?planet=nova-07#archive-index`|
|CINDER 139:200|熔岩裂谷|ELYSIA `planets.html?planet=elysia#archive-index`|
|AMBER 139:239|金色高原|VERAN `planets.html?planet=veran#archive-index`|

初始 umbra。定位點為有名稱的原生按鈕，點擊、Enter、Space 共用同一選取流程。依 systemId 查完整資料與代表星球，成功後一次更新唯一選取標記、aria-pressed、星系中英文名、介紹、代表星球、環境、圖片及 alt。焦點留在觸發點，播報新選取名稱。重選不重複建立內容，無效 ID 保留前次完整狀態。下方索引維持三筆。

### E1｜生物與視窗

006-E1 已實作。main.js 僅於 .dive-page 動態匯入 deep-dive.js。initDeepDive 驗證三個唯一 ID、站點、圖檔、視窗欄位、兩個關閉操作、收藏與進度元件後啟用。data-dive-ready 防止重複綁定。species.js 匯出 species 陣列，欄位為 id、nameZh、nameEn、planetId、stationId、habitat、description、image、alt。stationId 用於現場定位，habitat 顯示完整棲地。實際使用 sail-algae.png、veil-ray.png、vent-colony.png，居住範圍及文案與詳細頁圖鑑一致。

E1 最初使用兩個記憶體集合。正式版透過第 6 節的 session 送 observeSpecies 和 setFavorite，兩者帶 speciesId，後者另帶布林 selected。重開視窗時讀取快照，重載保留成功保存的兩個集合。

E1 的停用採樣與固定 0/3 已由 E2 接替。006-E3 再推導 XP、等級與成就。006-F 已接入持久化與 MISSIONS 收藏。未來若核准動畫，移動 .dive-species 整個容器，維持圖像、名稱與按鈕同步。動畫及捲動均不可觸發觀測。

每個生物透明圖與按鈕共用定位容器，縮放及換欄時一同移動。每種一個可操作點，遠近裝飾不重複建點。非操作圖層不攔截指標，HUD 留在頂列，捲動定位與鍵盤聚焦預留實際頂列高度。可雙向自然捲動，三站錨點始終有效。

006-E2-FIX 已依使用者核准調整網站，Figma 127:432 保留原始四態。定位點只呈現 Default、Hover、Focus Visible。Observed 保留於 observedSpeciesIds、data-observed 及無障礙名稱，離開滑入與鍵盤焦點後恢復原紫色掃描圖示，不加勾記或降低透明度。E1 的 Observed 覆蓋 Hover／Focus 問題已解決。

聚焦及滑入只改外觀。啟用後記下觸發點與捲動位置，依 speciesId 填入具標題的原生 dialog，showModal 成功才送 observeSpecies，集合新增該 ID。已辨識可重開。開啟時焦點進入視窗，背景不可點擊、聚焦或誤捲，Tab 留在視窗。Esc 與具名稱關閉鍵共用收尾，解除捲動鎖，恢復原位置及焦點且不跳頁。開啟失敗不記觀測、不殘留鎖定。

setFavorite(speciesId, selected) 由明確操作加入或移除，重送相同值不反轉。已收藏狀態須能辨識可取消，按鈕提供可讀名稱與狀態。取消只移除收藏，不清除 observed。MISSIONS 僅同步主動收藏，零筆顯示空狀態。觀測與收藏均不給 XP。

### E2｜採樣與每日事件

已實作於 js/data/missions.js、js/core/exploration.js、js/modules/deep-dive.js、js/modules/missions.js 與 js/main.js。以下為 E2 實際介面，取代 E1 兩個 Set 的內部實作。正式瀏覽器提交方式見第 6 節。

|id|title|targetId|availability|repeat|rewardXp|stationIds|
|---|---|---|---|---|---:|---|
|ice-echo|追查冰下回聲|nova-07|open|once|300|surface、drift、vents|
|lava-boundary|丈量熔流邊界|elysia|locked|once|240|空|
|plateau-ruins|比對高原遺構|veran|locked|once|260|空|
|daily-file|每日瀏覽星球檔案|nova-07|open|daily|100|空|

stations 提供 id、name、depth（公尺）。surface 冰潮裂谷 0、drift 浮光帶 280、vents 玄煙熱泉群 1420。任務由事件推導，沒有直接完成任務或指定 XP 的操作。

1. createExploration({ initial, now }) 可注入已驗證初始快照和測試時鐘。純記憶體工廠供測試及計算交易候選值。getSnapshot() 回傳 version 1、observedSpeciesIds、favoriteSpeciesIds、sampledStationIds、firstSample 及 rewards。快照、陣列、獎勵表與每筆紀錄皆凍結。未保存彙總數字。
2. dispatch(action) 保留 observeSpecies、setFavorite，新增 sampleStation（stationId）與 visitDetail（planetId）。回傳 status、reason、snapshot、newRewardIds。updated 才發布一次新快照，unchanged 表示合法重送，rejected 表示非法事件、型別、ID 或不支援的任務。訂閱與讀取不發獎。
3. commit(changes, mission) 在發布前合併事件與唯一獎勵。mission:ice-echo 及 daily:daily-file:YYYY-MM-DD 各自只寫一次。每筆含 missionId、targetId、localDate、completedAt（ISO 時刻）與 xp。localDate 使用事件當下本機 getFullYear、getMonth 加一及 getDate，月日補零。只有正式檔名、data-planet-id 與詳細頁主標題均符合時才由入口判定，返回快取 pageshow.persisted 時重判。未以日期計時器或錨點觸發。
4. 視窗只回應當次 updated。第三站由 newRewardIds 判斷並直接合併完成提示，重繪不再開窗。完成後回焦本站標題，觀測仍回生物按鈕。MISSIONS 從 sampledStationIds 推導尚未開始、進行中及已完成，從當日鍵推導每日進度，僅以 rewards 按 completedAt 降序顯示歷史。未開放調查固定 0/2、0/3。
5. E3 從有效獎勵推導總 XP、等級與成就。F 已處理 E2 跨文件每日防重、重載續做及完成視窗連往空歷史的限制。以下規則適用同來源的正式文件。

- sampleStation 僅接受三個有效站 ID。新站加入 sampledStationIds，進度取不重複站數，HUD、站點狀態、任務卡同步。按鈕由「採集聲紋」改為「已完成採樣」並阻止再提交。每次成功提示本站名稱與實際 n/3，關閉後維持捲動位置與合理焦點。若原按鈕已無法聚焦，回本站標題。提示不得互相堆疊。
- 首次集滿三個不同站，同一更新中寫入最後一站與 ice-echo 完成紀錄，自動 +300 XP，呈現 3/3、任務完成與深淵回聲條件達成。無須依序、觀測、收藏或額外領取。重按不得再給獎。另兩項調查顯示暫未開放，核心亦拒絕發獎。
- visitDetail 僅由正式 planet-detail.html 的 NOVA-07 詳細內容初始化或返回該頁時觸發。以事件當下本機年、月、日組 YYYY-MM-DD，不截取 UTC 日期，不用滿 24 小時判斷。每天首次有效造訪 +100 XP。同日多次、返回或重載共一筆。跨午夜停留不自動發獎，下一次有效造訪重新判定。預覽、錨點、深潛及一般瀏覽不計。

## 5. E3｜XP、等級與成就

006-E3 已實作。使用者核准「初次接觸」以首次成功聲紋採樣為準，觸發條件及日期來源已結案。此節取代 E1、E2 的暫定進度及徽章示意規則。F 已接入實際收藏，重載依保存的事實重新推導進度。

- js/core/exploration.js 在第一個合法 sampleStation 事件只取一次 now()，同次提交 sampledStationIds 與 firstSample。後續站點、重送、觀測及收藏皆保留原始事實。freezeSnapshot 複製並凍結 firstSample，維持 version 1。沒有既存持久化資料或遷移。
- js/core/progress.js 是純計算模組。deriveProgress 從已開放且符合任務鍵、目標及 XP 的唯一 rewards 加總，筆數即已完成任務數，含不同本機日期的每日任務。rewardKey 移至 js/data/missions.js 供提交與計算共用。三站只算一次調查，單站、觀測、收藏及徽章皆不給額外 XP。
- deriveLevel 接受非負安全整數，供門檻測試獨立使用。deriveAchievements 依事實回傳各 ID 的 count、goal、unlocked 與 completedDate。getNewAchievements 比較提交前後快照，只有從未解鎖轉為已解鎖才列入 dispatch 結果 newAchievementIds。未變更及拒絕事件回空陣列。不保存通知旗標、成就日期副本或彙總值。
- 首站在 SAMPLE ACQUIRED 顯示「成就解鎖｜初次接觸」，第二站只顯示採樣結果。第三站在 MISSION COMPLETE 合併顯示 +300 XP 與「成就解鎖｜深淵回聲」。開窗失敗時站點文字包含同一通知。初始化、回填、訂閱、pageshow、重繪皆不重播。生物定位點維持 E2-FIX 三態。

新使用者空紀錄、LV.01、0 XP。靜態 580 XP、2/3、收藏及日期均為展示，禁止匯入。總 XP 只加總有效且唯一的獎勵紀錄。等級取已達最高門檻。本級已得為總額減本級門檻，分母為下級門檻減本級門檻，尚差為下級門檻減總額。

|級別|稱號|累積 XP|本級跨度|
|---|---|---:|---:|
|LV.01|見習觀測員|0|200|
|LV.02|軌道巡查員|200|300|
|LV.03|星域調查員|500|500|
|LV.04|深空領航員|1,000|800|
|LV.05|星際開拓者|1,800|最高級，總額繼續增加|

一般等級比例為本級已得除以本級跨度，原生 progress 使用這兩個數值。最高級 requiredXp、nextThreshold 均為 null，remainingXp 為 0，ratio 為 1。總額繼續累積，介面以 1/1、MAX LEVEL 及「已達最高等級」呈現。五張等級卡僅目前一張標示 aria-current="step"。

|ID|成就|條件|
|---|---|---|
|first-contact|初次接觸|任一站首次成功採樣即從 0/1 到 1/1，日期取 firstSample.localDate。詳細頁、觀測、收藏、滑入、聚焦、捲動與無效操作均不計。|
|deep-echo|深淵回聲|0/3 未解鎖，1/3、2/3 進行中，三個不同有效站點與 mission:ice-echo 同時成立時解鎖，日期取該獎勵 localDate。|
|three-worlds|三境行者|只計 ice-echo、lava-boundary、plateau-ruins 的有效調查獎勵，以不同 targetId 去重，每日不計。目前最多 1/3。未來三者皆完成時取最後完成調查的 localDate。|

## 6. F｜Local Storage 合約

006-F-FIX 將同一 HTTP origin 下的單一鍵 `orbital.exploration` 升為 JSON 外層 `{ version: 2, epoch, snapshot }`。僅接受這三欄。epoch 為 crypto.randomUUID() 產生的小寫 UUID v4，僅用於儲存協調。snapshot 仍為下列 version 1 純核心快照，探索事件、XP、等級及成就不讀取 epoch。

|欄位|型別與約束|
|---|---|
|version|整數 1，獨立於設計版本。|
|sampledStationIds|有效站點 ID 字串陣列，預設空、無重複。|
|firstSample|零站必為 null。有採樣時必為 { stationId, localDate, completedAt }，站點須等於 sampledStationIds[0]，本機日期為有效 YYYY-MM-DD，時刻為有效 ISO UTC 字串。|
|observedSpeciesIds|已觀測生物 ID 陣列，預設空、無重複。|
|favoriteSpeciesIds|主動收藏生物 ID 陣列，預設空、無重複。|
|rewards|預設空的紀錄表，以 rewardId 為唯一鍵。每筆有 missionId、targetId、localDate、completedAt（ISO 時刻）、xp（正整數）。|

調查鍵固定為 `mission:ice-echo`，每日鍵如 `daily:daily-file:2026-12-14`。兩者 targetId 均為 nova-07。rewards 同時保存任務完成事實、每日領獎與探索歷史。#history 依完成時刻新到舊呈現本機完成日、任務、目標及 XP。只存一筆事實，不另存 XP 總額、等級、成就旗標、完成計數或歷史副本。重複鍵不追加。已領日期即使時鐘回撥也不得再領。

E3 Review P2-01 已處理。首次採樣晚於任務完成時刻仍可載入，以採樣陣列順序、合法站點和唯一獎勵判定。保留原始時刻，不交換、不補獎。localDate 按日曆往返檢查年月日及閏年，completedAt 接受 YYYY-MM-DDTHH:mm:ssZ 或附一至三位小數的 UTC 時刻，分別驗證，不要求兩者同日。歷史依實際時刻降序，同時刻維持獎勵表列舉順序。

只接受上述六欄及各紀錄列出的欄位，根物件、首次紀錄與獎勵表皆須為普通物件。未知欄位整份判 invalid，保留原文。站點限 surface、drift、vents，生物限 prism-sail-algae、echo-veil-ray、bellpulse-colony，各陣列不得重複。收藏不推補觀測。每日鍵末段等於 localDate，固定 100 XP。三站全滿必須有唯一 300 XP 的 ice-echo，未滿不得有該獎勵，拒絕其餘任務與不一致紀錄。

1. 載入及 pageshow 時先重新讀取，檢查 JSON、版本、欄位型別、ID 白名單、日曆日期、時刻、鍵與任務對應、XP 固定金額及三站與調查獎勵一致性。不可用任意文字渲染 HTML。缺鍵與讀取失敗須區別。
2. 舊版只經已定義遷移並驗證後更新。無遷移、未知新版、損壞或不一致時保留原值，顯示無法載入，禁止以空白資料覆寫或自動補獎。提供重試及明確確認的重置。
3. getSession() 每文件僅一個正式實例。getSnapshot() 回傳最後有效凍結快照，尚無有效值時為 null。subscribe(listener) 立即及後續提供快照和狀態。正式 dispatch(action) 和 reset() 均回傳 Promise，結果含 status、reason、snapshot、newRewardIds、newAchievementIds。updated、unchanged、rejected 之外，storage-error 保留上次確認值並回傳兩個空清單。僅當次提交成功才顯示完成提示。
4. 重置前說明將清除採樣、觀測、收藏、歷史及獎勵。取消不變。確認後在同一專案鎖內以單次 setItem 寫入全新 epoch 和空快照，失敗保留原值與世代。其他鍵不變。當日任務可於下次有效造訪再領，其他分頁同步不送造訪。

### 交易順序與限制

- storage.js 唯一接觸 localStorage。read 區分 missing、legacy、valid、invalid、unsupported-version、unavailable。首次缺鍵或驗證通過的舊 v1 必須先取得專案鎖再重讀。若已有合法 v2 則直接採用，否則依鎖內結果包裝空快照或原 v1，保留所有事實、順序與時刻。遷移本身不派發事件。失敗保留原文，無效資料及未知版本禁止自動覆寫。僅明確確認重置且鎖內原文未變時可替換壞檔。
- session.ready 等待首次讀取及必要的鎖內初始化。尚未取得有效 epoch 不接受探索寫入。無 Web Locks 時仍可讀取合法 v1 或 v2，不初始化、不遷移、不寫入。
- Web Locks 排他鎖 `orbital.exploration.write` 依取得順序處理。提交操作或重置時擷取 epoch，鎖內重新讀取並完整驗證。即使快照相同，只要世代不同便同步最新內容並回 rejected/stale，獎勵與成就清單皆空。只有同世代才依鎖內快照計算候選值，保存成功再發布。一般提交沿用 epoch。
- 初始化、pageshow、回到前景以及同儲存區的專案鍵或 key=null 事件重讀實值，不拿事件內容回填。單純同步不發獎、不重播。僅正式詳細頁初始化、pageshow.persisted 或失敗後手動重試核對資格與當日鍵。提示區可重讀，失敗的採樣或取消收藏可再按原操作，重置需重新確認。
- 外部移除鍵或清除儲存區後，偵測缺鍵便使舊世代失效，在鎖內重讀並按需建立空世代，不從記憶體回寫。只保障同來源、遵守相同鎖協議的網站操作。外部工具可繞過鎖、偽造或還原舊 epoch，無防作弊、遠端備份或跨裝置保證。
- 收藏區無有效快照時顯示「收藏紀錄尚未載入」。讀取成功才區分空收藏或卡片，保留上次有效資料時標示尚未同步。重試先重新讀取，僅原有效世代相符時呼叫操作回呼。已換代一律只同步。無原世代時，除下列首次詳細頁恢復外也只同步。回呼拋錯時顯示未確認、記錄錯誤並解除停用。
- 006-G 僅正式 NOVA-07 詳細頁啟用 initialVisit。首次缺鍵初始化失敗、拒讀或合法 v1 遷移失敗且從未取得快照時，按重試才可呼叫 recoverInitialVisit。先讀取再於寫入鎖內核對來源、讀取狀態與 epoch。若已知有外部分頁變動、曾缺鍵或待遷移卻已變成 v2、等待時更換世代，只同步。首次拒讀在未收到變更通知時，以恢復後可讀的資料為比較起點。
- 恢復取得有效世代後再次比對 epoch，重新驗證目前 main、星球 ID、主標題及 pathname。沿用 visitDetail 鎖內判定當下本機日期，保存成功才成立。若此時保存失敗，再次操作走原有同世代重試。單純重讀、可見性變更及 storage 事件不發獎。
- 006-G 已開啟的採樣視窗隨同一世代的進度更新數字，站點、成就與獎勵只反映原提交。換代關窗，不重播。

## 7. 後續驗收矩陣

以下為待執行案例。使用固定來源的本機 HTTP Server，勿以 file:// 判定模組與儲存。先以 1440、390px 測正常路徑，再驗證手機斷點兩側、320px、32px 根字級、forced-colors、鍵盤與觸控。狀態須有文字或形狀提示，不能只靠顏色。動態結果以適當的 status 或具名稱視窗通知，避免重複播報。

|編號|操作與預期|
|---|---|
|B1|五頁依序開關、Tab、Shift+Tab、Esc、選取連結。核對 aria-controls、展開值、焦點回復與收合後不可聚焦。展開中切桌面再回手機，無殘留隱藏或焦點遺失。深潛仍用專屬頂列。|
|C1|輸入「  nOvA-07  」「熔炎」「琥珀」「CINDER」各一筆。純空白加全部三筆，火山一筆。NOVA 加火山為零且顯示清除。清除回三筆並回焦搜尋框，零筆時仍能從獨立預覽進詳細頁與深潛。|
|C2|三個有效網址各一筆，重載保留預篩。空值、未知、無參數重載回三筆。清除保留其他參數與錨點，返回及前進後欄位、選取、筆數與卡片一致。|
|C3|鍵盤操作類型、重選與清除。只有一項 pressed，隱藏卡片不可聚焦。中文組字不中斷，特殊符號按字面搜尋。模組失敗仍可瀏覽靜態卡片。|
|D1|初始 UMBRA，以滑鼠及鍵盤輪選 CINDER、AMBER、UMBRA。每次唯一選中且文圖與代表星球一致。重選及未知 ID 不破壞前次畫面。|
|D2|三態核對上表網址、環境、開放提示與索引。無詳細頁時 Tab 跳過次連結。狀態僅由圖例播報，選取不捲動至詳情。停用 JS 或匯入失敗時仍有 UMBRA 原生連結與全部索引卡。|
|D3|各星球資料庫入口僅顯示對應一筆。全部類型下純空白恢復三筆，清除保留 ref 與 hash。模擬 replaceState 失敗時仍可操作，重載依未更新的網址預篩。|
|E1a|三點各自點擊與鍵盤開啟，確認觀測前後三種外觀一致、44px 命中範圍、資訊正確、背景不可操作。不同捲動高度分別 Esc 及按鈕關閉，核對焦點與 scrollY。重開已觀測點不新增紀錄。窄版及放大時 HUD、透明圖與裝飾不擋點。|
|E1b|觀測不自動收藏。三種生物分別加入、重開、取消、重送相同 selected，觀測不受影響。重載保留觀測、收藏與實際採樣進度。模擬 showModal 失敗不得記錄觀測或殘留捲動鎖。|
|F 收藏|驗收跨頁 #collection 及重載保留。取消後回深潛仍已觀測且可再收藏，XP 不變。|
|E2a|每次從空狀態直接進深潛，跑三站全部六種排列。每次 0→1→2→3，提示和本站按鈕一致，關閉不跳位。連點末站只有一筆 300 XP。|
|F 續做|第二站重載後續做、完成後重訪只有一筆 300 XP。跨文件每日限領、跨頁歷史與多分頁同步另驗。|
|E2b|同日造訪詳細頁兩次只得 100，當日完成三站合計 400。模擬本機 23:59 與次日 00:01 再訪，合計 500，回撥已領日期不再給。兩個停用調查從 UI 或直接送事件皆不得獲獎。|
|E3|重載重算 XP、進度與成就，不再播報。以純函式測試輸入 0、各門檻前一點／當點／後一點及超過 1,800。例 499 為 LV.02 的 299/300，500 為 LV.03 的 0/500，580 為 80/500，1,801 仍 LV.05。任一首站解鎖初次接觸，第二站無通知，第三站只通知深淵回聲。三境行者最多 1/3。|
|F1|新來源、跨頁、返回快取、重載及雙分頁更新，核對採樣、收藏、獎勵與歷史一致。測非法 JSON、未知版本、假 ID、錯誤 XP、拒絕存取及配額不足。不得崩潰、覆寫壞檔、誤報成功或重試重複加分。測重置取消、確認及新世代寫入失敗。|
|共用|停用 JS 或模組載入失敗時，六頁內容、導覽、索引、詳細頁及三站錨點仍可閱讀與跳轉，未初始化控制項不假裝可操作。重跑 005-F 流程 A–F，正常使用無未處理例外。|

## 8. 待決策與後續擴充

- F 的跨頁驗收見[整合紀錄](site-integration.md)，006-G 最新結果見[互動整合驗收](interaction-integration.md)。故事手記與原稿星球收藏不產生個人紀錄。
- 窄版固定 HUD 與取消收藏文案待確認。
- 重置後當日可再領已確認。舊獎勵由新世代空快照取代。
- 後續若另行核准 GSAP 或 Three.js，僅由展示層訂閱狀態，保留 DOM 控制項、原生捲動、靜態圖與減少動態效果的替代體驗。動畫完成、場景進入與渲染幀不得觸發採樣或發獎。006 不引入相關依賴。
