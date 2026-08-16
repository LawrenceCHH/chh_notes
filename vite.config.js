import { fileURLToPath, URL } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'
import { VitePWA } from 'vite-plugin-pwa'

const rootDir = path.dirname(fileURLToPath(import.meta.url))
const postsJsonPath = path.join(rootDir, 'src/data/posts.json')

// SSG 要預先渲染的文章路由清單,一律從 generate-posts-metadata.js 產生的
// src/data/posts.json 讀出來,不寫死 slug 清單。跑 `vite build` 前
// `npm run generate:posts` 一定已經先跑過,所以這裡讀得到最新內容。
function readPostSlugs() {
  if (!fs.existsSync(postsJsonPath)) return []
  const posts = JSON.parse(fs.readFileSync(postsJsonPath, 'utf8'))
  return posts.map((post) => post.slug).filter(Boolean)
}

// https://vite.dev/config/
export default defineConfig({
  base: '/chh_notes/',
  plugins: [
    vue(),
    vueDevTools(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      strategies: 'generateSW',
      includeAssets: ['favicon.ico'],
      manifest: {
        name: 'chh_notes 技術筆記',
        short_name: 'chh_notes',
        description: 'chh_notes 是一個技術筆記與軟體開發實踐紀錄站。',
        start_url: '/chh_notes/',
        scope: '/chh_notes/',
        display: 'standalone',
        lang: 'zh-TW',
        // main.css 既有的語意 Token:--color-primary(強調色) / --color-paper(頁面底色)
        theme_color: '#6f675b',
        background_color: '#ffffff',
        icons: [
          {
            src: '/chh_notes/img/icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
          },
          {
            src: '/chh_notes/img/icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  ssgOptions: {
    includedRoutes(paths) {
      const staticPaths = paths.filter((p) => !p.includes(':'))
      const postPaths = readPostSlugs().map((slug) => `/posts/${slug}`)
      // GitHub Pages 找不到路徑時會直接回傳 dist/404.html(靜態檔案伺服器
      // 慣例,不是前端路由接手)。'/404' 沒有對應的靜態路由,會落到
      // catch-all `/:pathMatch(.*)*` 渲染 NotFoundView,vite-ssg 依路徑
      // 命名輸出檔案,產生的檔名剛好就是 `404.html`,不需要事後改檔名。
      return [...staticPaths, ...postPaths, '/404']
    },
  },
})
