import './assets/main.css'

import { ViteSSG } from 'vite-ssg'
import App from './App.vue'
import { routes } from './router'

// vite-ssg 進入點:build 時在 Node 端把每個路由(見 vite.config.js 的
// ssgOptions.includedRoutes)各自 renderToString 成獨立的靜態 HTML,
// 讓每篇文章都有自己的 <title>/OG meta,社群爬蟲抓得到。
// 開發模式(`npm run dev`)與一般 CSR 導覽行為不受影響,ViteSSG 在瀏覽器端
// 等同於原本的 createApp(App).use(router).mount('#app')。
export const createApp = ViteSSG(App, { routes, base: import.meta.env.BASE_URL })
