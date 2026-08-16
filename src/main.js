import './assets/main.css'

import { ViteSSG } from 'vite-ssg'
import App from './App.vue'
import { routes } from './router'

// vite-ssg 進入點:build 時在 Node 端把每個路由(見 vite.config.js 的
// ssgOptions.includedRoutes)各自 renderToString 成獨立的靜態 HTML,
// 讓每篇文章都有自己的 <title>/OG meta,社群爬蟲抓得到。
// 開發模式(`npm run dev`)與一般 CSR 導覽行為不受影響,ViteSSG 在瀏覽器端
// 等同於原本的 createApp(App).use(router).mount('#app')。
export const createApp = ViteSSG(App, { routes, base: import.meta.env.BASE_URL }, ({ isClient }) => {
  if (isClient) registerServiceWorkerAutoReload()
})

// PWA 用 registerType: 'autoUpdate',新版 Service Worker 裝好後會自己
// skipWaiting + clientsClaim(見 vite.config.js VitePWA 設定),但已經開著
// 的分頁不會因此自動換內容 —— 使用者要手動整頁重新整理才看得到新版,
// 這就是舊分頁/已加到主畫面的 PWA 常常「怎麼改都沒生效」的原因。
// 這裡補上:controllerchange 一觸發(代表新 SW 已接管)就整頁 reload 一次;
// 並且每小時主動戳一次 update(),避免久沒關閉的分頁一直偵測不到新版本。
function registerServiceWorkerAutoReload() {
  if (!('serviceWorker' in navigator)) return

  let reloaded = false
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded) return
    reloaded = true
    window.location.reload()
  })

  window.addEventListener('load', () => {
    navigator.serviceWorker.getRegistration().then((registration) => {
      if (!registration) return
      setInterval(() => registration.update(), 60 * 60 * 1000)
    })
  })
}
