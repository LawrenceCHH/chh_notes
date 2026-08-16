# chh_notes

`chh_notes` 是一個技術筆記與軟體開發實踐紀錄站，用 Vue 3 + Vite 打造，內容涵蓋前端開發、Markdown 卡片語法設計、敏捷開發（SDD/BDD/TDD）等主題的實作過程。文章以 Markdown 撰寫，建置時預先渲染成獨立靜態 HTML（`vite-ssg`），部署在 GitHub Pages。

線上網址：<https://lawrencechh.github.io/chh_notes/>

## 技術棧

- Vue 3（Composition API）+ Vue Router
- Vite + `vite-ssg`（建置時預先渲染每條路由，含每篇文章的獨立靜態頁與 OG meta）
- Tailwind CSS v4
- `marked` + 自訂 Card DSL（`src/utils/markdown.js`、`markdown-cards.js`、`markdown-sections.js`）
- `vite-plugin-pwa`（離線快取）
- GitHub Actions 自動部署到 GitHub Pages

## 本地開發

需求：Node.js `^22.18.0` 或 `>=24.12.0`（見 `package.json` 的 `engines`）。

```sh
npm install
npm run dev
```

`npm run dev` 會先跑 `generate:posts`（解析 `src/posts/*.md` 的 front matter，產生 `src/data/posts.json`），再啟動 Vite 開發伺服器。

## 新增一篇文章

1. 在 `src/posts/` 新增一個 `.md` 檔（檔名可用中文，不影響網址）。
2. 檔案開頭要有 YAML front matter，至少包含：

   ```yaml
   ---
   title: "文章標題"
   subtitle: "文章副標（選填）"
   date: 2026-08-16
   en-slug: your-english-slug
   tags:
     - 標籤一
     - 標籤二
   ---
   ```

   - **`en-slug` 是必填欄位**，決定文章網址（`/posts/<en-slug>`）。這個值只能是小寫英數字與連字號（`^[a-z0-9-]+$`），且全站不可重複；缺少或格式不合法、或重複，`npm run generate:posts` / `npm run build` 會直接報錯中止，而不是悄悄用檔名頂替 —— 網址是對外長期契約，寧可建置失敗也不要悄悄產生錯誤網址。
   - 可選欄位：`cssclass`（套用 `src/assets/post-styles/` 底下的排版樣式）、`noindex`（設 `true` 時該篇不會出現在 sitemap 也會標記 `robots: noindex`）。
3. 內文支援標準 Markdown，以及本站自訂的 Card DSL fence 區塊（compare / prep / info / stepper / accordion / quickjump / stop 等），語法規則見 `src/posts/2026-08-15-卡片語法速查表.md` 這篇文章。
4. 存檔後執行 `npm run dev` 或 `npm run build`，`scripts/generate-posts-metadata.js` 會自動重新解析並產生索引資料，文章即會出現在首頁與 `/posts` 列表。

## 建置

```sh
npm run build
```

依序執行：解析文章 metadata → `vite-ssg build`（產生每條路由的靜態 HTML，含每篇文章的獨立頁面與 OG meta）→ `scripts/generate-seo-files.mjs`（產生 `dist/sitemap.xml` 與 `dist/robots.txt`）。

建置成功後可用以下指令本地預覽 `dist/` 產出：

```sh
npm run preview
```

## Lint / Format

```sh
npm run lint     # oxlint + eslint，皆帶 --fix
npm run format   # prettier 格式化 src/
```

## 渲染回歸驗證

Markdown 渲染管線（Card DSL）搬遷自舊架構時，用 `scripts/verify-card-render.mjs` 比對渲染輸出是否逐字元相同，作為修改 `src/utils/markdown*.js` 時的品質防線：

```sh
node scripts/verify-card-render.mjs
```

## 聯絡表單

`/contact` 頁的表單送到 Google Apps Script 端點，網址存放於 `.env.production` 的 `VITE_CONTACT_ENDPOINT`（此值會被打包進前端 bundle，屬公開資訊，故直接進版控）。表單帶有 honeypot 欄位防機器人濫用。

## 部署

`main` 分支 push 後由 `.github/workflows/deploy.yml` 自動建置並部署到 GitHub Pages，也可在 GitHub Actions 頁面手動觸發（`workflow_dispatch`）。
</content>
