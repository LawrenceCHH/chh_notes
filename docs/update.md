# chh_notes 維護總覽

> **這份文件是本專案的維護入口。** 後續要改動這個網站的人(含 AI agent),請先讀完這份再動手。
> 最後更新:2026-08-16(v1 完成)
> 規劃過程與決策脈絡見 [`plan.md`](./plan.md)(未進版控,只在本機)。

---

## 1. 這是什麼

技術筆記網站,部署在 GitHub Pages。

- 網址:`https://lawrencechh.github.io/chh_notes/`
- Repo:`git@github.com:LawrenceCHH/chh_notes.git`,分支 `main`
- 架構:Vue 3 + Vite,建置時把每條路由**預先渲染成獨立靜態 HTML**
- 來源:網頁架構移植自 `/home/lawrencechh/j/travel`(旅遊主題的 Vite MPA 靜態部落格),只搬架構不搬內容

**這個站不是旅遊站。** 任何旅遊語境的文案都是移植殘留,看到就該清掉。

---

## 2. 動手前必讀:唯一不可退讓的防線

```bash
node scripts/verify-card-render.mjs
```

這支腳本拿 `/home/lawrencechh/j/travel` 的 3 篇文章,分別用**舊站渲染器**與**本專案渲染器**各渲染一次,比對輸出是否**逐字元完全相同**。

- 這是確認 Markdown 卡片語法沒有在移植過程中壞掉的唯一客觀證據。
- **任何改動後都必須維持 3 篇 0 diff。**
- 因此以下三支檔案是**禁改**的:
  - `src/utils/markdown-cards.js`
  - `src/utils/markdown-sections.js`
  - `src/utils/markdown.js`

真的需要改渲染邏輯時,先想清楚為什麼,並在改完後接受「基準會變」這件事 —— 那等於放棄了與舊站的一致性保證。

`/home/lawrencechh/j/travel` 與 `/home/lawrencechh/j/note` 一律**唯讀**,不得寫入。

---

## 3. 怎麼新增一篇文章

把 Markdown 檔放進 `src/posts/`,檔名建議 `YYYY-MM-DD-標題.md`(檔名可以是中文)。

### front matter 欄位

```yaml
---
title: "文章標題"                    # 選填,沒填就用 en-slug
subtitle: "副標,同時當作分享預覽的描述文字"   # 選填
date: 2026-08-16                    # 選填,沒填就取檔名前綴的日期
en-slug: my-article-slug            # 必填
tags:
  - Vue
  - 前端
cssclass: img-grid                  # 選填,Obsidian 慣例,掛在文章容器上
noindex: true                       # 選填,預設不設
---
```

| 欄位 | 說明 |
| --- | --- |
| `en-slug` | **必填**。網址就是 `/posts/<en-slug>`。只允許小寫英數與連字號。**缺少、格式錯誤或與其他文章重複,建置會直接失敗** —— 這是刻意的,網址是對外的長期契約,寧可建置當場失敗也不要悄悄產生錯誤網址。 |
| `cssclass` | Obsidian 筆記庫的慣例欄位。會掛到文章容器的 class 上,讓筆記維持在 Obsidian 內的排版。讀者看不到這個值。 |
| `noindex` | 設 `true` 時,該篇輸出 `robots: noindex, nofollow` 且不進 sitemap。網址照樣打得開,但不會被搜尋引擎索引。目前沒有文章啟用。 |

**所有 front matter 屬性都不會顯示給讀者。** 產生器與網頁渲染器兩處都會先剝掉屬性區塊。

### 從 Obsidian 筆記匯入的注意事項

- 筆記習慣在正文開頭再寫一次 H1。網頁本來就會自己渲染標題,所以**渲染器會自動去掉正文開頭那一行 H1**,你不用改寫筆記格式。
- 圖片要一併搬進 `public/img/posts/`,並把 Markdown 裡的路徑改成站內絕對路徑,例如 `/chh_notes/img/posts/圖檔.svg`。
- 匯入後跑一次 `npm run generate:posts` 確認 metadata 正確。

### 卡片語法

站上有 7 種卡片語法(compare / prep / info / stepper / accordion / quickjump / stop)。語法速查看站上的〈卡片語法速查表〉那篇,或直接讀 `src/utils/markdown-cards.js` 的實作。

---

## 4. 建置流程

```bash
npm run dev        # 本機開發
npm run build      # 產生 dist/
npm run preview    # 預覽建置結果
npm run lint       # oxlint + eslint
```

`npm run build` 實際是三步:

1. `node scripts/generate-posts-metadata.js` —— 掃 `src/posts/`,產生 `src/data/posts.json`(含 slug 驗證、閱讀時間計算、用 `git log` 取最後更新日期)
2. `vite-ssg build` —— 預先渲染所有路由成獨立 HTML
3. `node scripts/generate-seo-files.mjs` —— 產生 `dist/sitemap.xml` 與 `dist/robots.txt`

**完整建置要一到兩分鐘**(有一篇 148KB 長文要預先渲染),不要以為卡住就中斷。

### 主要依賴

| 套件 | 版本 | 用途 |
| --- | --- | --- |
| vue | ^3.5.40 | |
| vue-router | ^5.2.0 | |
| vite | ^8.1.5 | |
| vite-ssg | 28.3.0 | 建置時預先渲染 |
| @unhead/vue | **2.1.17(釘住)** | 每頁的 title 與分享用 meta |
| vite-plugin-pwa | 1.3.0 | Service Worker 與 manifest |
| tailwindcss | ^4.3.3 | |
| marked | ^12.0.2 | Markdown 渲染,與舊站同大版本 |

> **`@unhead/vue` 必須釘在 2.x,不要升到 3.x。** `vite-ssg` 內部自帶 2.x,若頂層裝 3.x 會變成兩份互不相干的實例,結果是**建置照樣成功、但 meta 標籤完全沒被注入** —— 靜默失敗,很難查。升級前請先確認 `npm ls @unhead/vue` 顯示 `deduped`。

---

## 5. 這個站怎麼被搜尋引擎與社群平台看見

這是整個專案花最多力氣解的問題,改動前務必理解。

**問題**:純前端渲染的網站,內容是瀏覽器執行 JavaScript 後才生出來的。LINE、Facebook、X 的預覽爬蟲不執行 JavaScript,只看原始 HTML —— 結果所有文章分享出去的預覽卡片會長得一模一樣。

**解法**:用 `vite-ssg` 在建置時把每條路由預先渲染成獨立 HTML,每篇文章各自帶正確的 title 與 OG meta,而且**原始碼裡就看得到文章內文**。

**驗證方式**(改動 SSG 相關設定後請重跑):

```bash
npm run build
# 每篇文章應各有一份 HTML,且大小與文章長度成正比
ls -la dist/posts/*.html
# 標題應為該篇文章的標題,不是站台預設標題
grep -o '<title>[^<]*</title>' dist/posts/vue3-rebuild-notes.html
```

HTML 檔案大小是最快的健康指標:若某篇文章的 HTML 只有幾 KB 而文章其實很長,代表**預先渲染沒抓到內文,產出的是空殼**,分享預覽會失效。

### 一個容易踩的陷阱

文章內文是**按需載入**的(`src/composables/usePosts.js` 的 `loadPostContent`,用非 eager 的 `import.meta.glob`),目的是讓 148KB 那篇長文各自獨立成 chunk,不拖累首頁首次載入。

但預先渲染時,非同步載入必須被**等待**才會出現在輸出的 HTML 裡。目前的解法是 `PostDetailView.vue` 用 top-level `await` 讓它變成 async 元件,並在 `src/App.vue` 包 `<Suspense>`。

**改這一段時要同時確認兩件事**:靜態 HTML 仍含內文,以及長文仍是獨立 chunk。兩者只顧一邊都會退化。

---

## 6. 部署

`.github/workflows/deploy.yml`:推送到 `main` 或手動觸發時,建置並部署到 GitHub Pages。

幾個不能改掉的設定:

- **`fetch-depth: 0`** —— 文章的「最後更新日期」取自 `git log`,淺層 clone 拿不到完整歷史。
- **Node 22** —— 跟著 `package.json` 的 `engines` 宣告走。本機目前是 Node 20,建置雖然能跑,但那是碰巧相容而非宣告支援。
- **`base: '/chh_notes/'`**(在 `vite.config.js`)—— 這是 GitHub Pages 的子路徑,改了整站資源路徑都會壞。

404 頁是建置時預先產生的真實頁面(`dist/404.html`),不是「先載空殼再由前端跳轉」的舊技巧,所以使用者打錯網址不會看到閃爍。

---

## 7. Contact 表單

- 前端:`src/views/ContactView.vue`
- 後端:Google Apps Script,把資料寫進 Google 試算表「chh_notes 建議收集」
- 端點網址:`.env.production` 的 `VITE_CONTACT_ENDPOINT`

三件不能改的事:

1. **端點網址讀環境變數,不寫死在程式碼裡。**
2. **送出必須用 `FormData`,不可改成 JSON。** 改 JSON 會觸發瀏覽器的跨來源預檢請求,而 Google Apps Script 擋預檢,表單會直接失敗。
3. **honeypot 欄位 `website` 要保留。** 它對使用者隱藏(移出畫面,不是 `type="hidden"`),機器人填了它後端會靜默丟棄。

端點網址會被打包進前端,任何人看網頁原始碼都拿得到 —— 這是所有純靜態站表單的共同狀況,防護靠 honeypot 與後端的字數上限,不靠藏網址。因此 `.env.production` 直接進版控。

**Apps Script 改了程式碼要重新部署才會生效**:部署 → 管理部署作業 → 編輯 → 版本選「新版本」。網址不會變。若用「新增部署作業」網址會變,要同步更新 `.env.production`。

---

## 8. 待辦:需要人工處理的事

| # | 事項 | 為什麼需要人 |
| --- | --- | --- |
| 1 | **GitHub repo Settings → Pages → Source 選成「GitHub Actions」** | 網頁上唯一必須手動點的開關。沒設的話部署流程會在最後一步失敗。 |
| 2 | 首次部署後,確認 Actions 綠燈,並實際開啟網站與一個不存在的網址驗證 404 | GitHub Pages 的伺服器層行為本機無法模擬 |
| 3 | 刪掉 Google 試算表裡的測試資料(暱稱 `[測試] Claude Code`) | 資料在 Google 試算表裡,不在程式碼裡 |
| 4 | 換掉 PWA 佔位圖示 `public/img/icons/icon-192.png`、`icon-512.png` | 目前是程式產生的佔位圖(主色底加白字 CN),需要正式設計 |
| 5 | 本機 Node 從 20 升到 22 | 與 `package.json` 的 `engines` 宣告一致,也與 CI 一致 |
| 6 | 決定是否要把〈Google Keep 筆記分則整理〉設為 `noindex` | 該篇 148KB,內容是 54 則個人筆記整理過程,含上百則第三方社群連結。目前**照常公開索引**,是使用者明確決定的。若之後想改成「網址打得開但不被搜尋引擎收錄」,在該篇 front matter 加 `noindex: true` 即可。 |

---

## 9. v1 的決策紀錄(為什麼是這樣做)

| 決策 | 結論 | 理由 |
| --- | --- | --- |
| 語言 | JavaScript,不用 TypeScript | 第一次學 Vue,先專注在 Composition API 與響應式概念 |
| 狀態管理 | 不用 Pinia,用原生 composable | 資料量小、無複雜跨頁狀態,之後真的需要再加,遷移成本低 |
| Markdown | 沿用舊站的 marked + 自訂卡片 DSL | 相容性最高,DSL 保留成本最低 |
| SEO | vite-ssg 預先渲染 | 兩份研究文件都標成最大架構風險,這是最貼近舊站、部署零負擔的解法 |
| 文章網址 | 描述式英文 slug,由 `en-slug` 指定 | 分享時看得懂,搜尋引擎也讀得懂。曾評估過「類別+編號」的代號式命名,因為可讀性代價太高而沒有採用 |
| Dark mode | v1 不做 | 但色彩一律走 `@theme` 語意 Token,不在元件寫死色碼,之後要加只需新增一組 Token |
| 測試 | v1 不裝 Vitest / E2E | 初期以架構重寫與 UI 可用為主。渲染回歸驗證腳本補上了最關鍵的那塊 |

---

## 10. 已知問題與事故紀錄

### 互動行為未經瀏覽器實測

篩選、搜尋、分頁、大綱捲動高亮這些瀏覽器端行為,只驗證了程式碼邏輯與建置產物,**沒有在真實瀏覽器裡點過** —— 這台機器沒有可用的無頭瀏覽器。

要確認的話:`npm run dev`,開 `http://localhost:5173/chh_notes/posts`,試標籤篩選與搜尋,再點進文章看大綱會不會跟著捲動高亮。

### 委派工具 agy 故障(2026-08-16 16:00 起)

本專案的階段 1~3 是委派給 `agy`(Google Antigravity CLI,Gemini Flash)執行的。**16:00 之後 agy 開始連續瞬間失敗**:1 秒內結束、零輸出、專案完全沒有變動。用最小指令(15:03 時同一份指令還能成功)複測仍然失敗,判斷是服務端問題,本機無法排除。

階段 4~6 改用 Claude Code 原生子代理(Sonnet)完成。

委派相關的設定仍保留著,agy 恢復後可繼續使用:

- 包裝腳本 `~/.claude/bin/agy-delegate`,內含硬性護欄:模型鎖 Flash 級別、單次 20 分鐘上限、每小時最多 6 次、任務規格檔 64KB 上限、只能在 git repo 根目錄執行、執行前快照保護清單並在事後驗證還原
- 保護清單 `.claude/delegation-protected`
- 權限規則在 `.claude/settings.local.json`:只允許包裝腳本,禁止直接呼叫 `agy`
- 委派紀錄在 `~/.claude/delegation-logs/-home-lawrencechh-j-chh_notes/`

### npm 安裝不穩

在這台機器上安裝 `vite-plugin-pwa` 這類依賴樹龐大的套件時,曾反覆出現 `ENOTEMPTY: directory not empty, rename ...`。這是 npm 在此檔案系統上解壓時的競態,重試前先清掉 npm 自己留下的 `.{name}-{hash}` 暫存目錄即可。

---

## 11. 目前站上的文章

| 網址 | 標題 | 閱讀時間 |
| --- | --- | --- |
| `/posts/vue3-rebuild-notes` | Vue 3 重構筆記 | 10 分鐘 |
| `/posts/card-dsl-cheatsheet` | 卡片語法速查表 | 8 分鐘 |
| `/posts/sdd-bdd-tdd-in-agile` | SDD × BDD × TDD 在敏捷團隊的實際運作指南 | 28 分鐘 |
| `/posts/google-keep-notes-report` | Google Keep 筆記分則整理 | 264 分鐘 |

前兩篇是驗證管線用的,但內容仍然有效,不需要當測試資料刪掉。〈卡片語法速查表〉日後寫文章時可以直接翻。
