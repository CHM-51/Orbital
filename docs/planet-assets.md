# 星球資料庫素材紀錄

以下九筆均來自私有庫 `CHM-51/Orbital-Assets`，來源 Commit SHA 為 `0fd348798f1fac42ee89e06fd656ba792fb3eaf9`。
每張均為 1254 × 1254 px 的 SVG，內嵌 WebP 並以圓形 clipPath 裁切。未轉換格式，來源與輸出 SHA-256 相同，已比對同一提交的 SHA256SUMS。

| ID | 星球 | 來源相對路徑 | 專案相對路徑 | 大小（bytes） | SHA-256 |
| --- | --- | --- | --- | ---: | --- |
| veila | 幕雪星 | `assets/veila/globe.svg` | `assets/images/planets/planet-veila.svg` | 217907 | `8526047ab50e8da01fb534f1030076323ccc2e75a38cac1f7a18b9d7185e6218` |
| orun | 潮弦星 | `assets/orun/globe.svg` | `assets/images/planets/planet-orun.svg` | 198042 | `63152fdd95759e514ebbb912070efc1e006230403118c3196224de7537e6314b` |
| nyra | 暮環星 | `assets/nyra/globe.svg` | `assets/images/planets/planet-nyra.svg` | 189978 | `f627b60b98b7dc7049d4f33b46a2dee6ad5fc45c7af1177ab5d78720a3cf62b8` |
| silex | 琉脊星 | `assets/silex/globe.svg` | `assets/images/planets/planet-silex.svg` | 199707 | `c20fdabed94d1e363904e5c28aafc8e6f837b3177a8d7321deb22011012b9932` |
| vayu | 雷翎星 | `assets/vayu/globe.svg` | `assets/images/planets/planet-vayu.svg` | 71555 | `eaf314927e6db61a47c4edaa0d719f8136e859f815832d9d5e75f243d58981f9` |
| korva | 赭輪星 | `assets/korva/globe.svg` | `assets/images/planets/planet-korva.svg` | 132587 | `2d1456aa6c2d92a4c428f3363c311436dfdf741124592447fdb311699d1763b6` |
| aurel | 懸蜜星 | `assets/aurel/globe.svg` | `assets/images/planets/planet-aurel.svg` | 181019 | `98dfca470fce189462ca6e8c350e2d90c1c2797f536c47dde22ee4b27faf906c` |
| talis | 鳴砂星 | `assets/talis/globe.svg` | `assets/images/planets/planet-talis.svg` | 128099 | `c01cfb696884cb04a296ac85b2b7cd7a3f516da522e3a6433a25a36dacecab69` |
| meroa | 汐鏡星 | `assets/meroa/globe.svg` | `assets/images/planets/planet-meroa.svg` | 297687 | `c5884efd966b47ba445363ebccec7cd24ad5399246ec17347e18fd62ab091fe1` |

## 資料對照

`js/data/planet-catalog.json` 依同一提交的 `catalog.json` 排序。新增九筆使用來源的 id、code、nameZh、systemId、type、alt 與 summary（對應 description），image 改用上表專案路徑。所有預覽路由均捨棄。

前三筆依 ID 沿用 `js/data/planets.js`，描述取自 `planets.html`。只有 NOVA-07 開放 `planet-detail.html`。其餘 detailHref 均為 null。若啟用備援，保留現有三張 HTML 卡片及其描述，搜尋與篩選使用回傳的三筆資料。
