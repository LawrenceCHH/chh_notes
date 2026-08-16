<script setup>
import { RouterLink, RouterView } from 'vue-router'
import { useHead, useSeoMeta } from '@unhead/vue'

// unhead 預設會把 <html lang> 覆寫成 "en",這裡明確指定回 zh-TW
// (原本 index.html 裡寫的值),避免 SSG 產出的靜態頁 lang 跑掉。
useHead({
  htmlAttrs: { lang: 'zh-TW' },
})

// 站台層級預設 meta。個別頁面(目前是 PostDetailView)會在自己的 setup 裡
// 再呼叫一次 useSeoMeta() 覆寫 title/description/OG 等欄位,覆寫順序由
// unhead 依元件掛載順序處理,子層晚於這裡執行,所以會蓋過這份預設值。
useSeoMeta({
  title: 'chh_notes 技術筆記',
  description: 'chh_notes 是一個技術筆記與軟體開發實踐紀錄站,記錄 Vue 3 前端開發、Markdown 卡片語法設計與敏捷開發(SDD/BDD/TDD)等主題的實作過程。',
  ogSiteName: 'chh_notes 技術筆記',
  ogType: 'website',
  ogImage: 'https://lawrencechh.github.io/chh_notes/img/icons/icon-512.png',
  twitterCard: 'summary_large_image',
})
</script>

<template>
  <div class="min-h-screen bg-paper text-ink flex flex-col">
    <header class="border-b border-sand/40 bg-surface">
      <div class="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <RouterLink
          to="/"
          class="text-xl font-bold font-serif text-ink hover:text-primary transition-colors"
        >
          CHH Notes
        </RouterLink>
        <nav class="flex items-center space-x-6 text-sm">
          <RouterLink
            to="/"
            class="text-muted-text hover:text-primary transition-colors"
            exact-active-class="text-primary font-semibold"
          >
            首頁
          </RouterLink>
          <RouterLink
            to="/posts"
            class="text-muted-text hover:text-primary transition-colors"
            active-class="text-primary font-semibold"
          >
            文章
          </RouterLink>
          <RouterLink
            to="/contact"
            class="text-muted-text hover:text-primary transition-colors"
            active-class="text-primary font-semibold"
          >
            聯絡
          </RouterLink>
        </nav>
      </div>
    </header>

    <div class="flex-1">
      <!-- PostDetailView 用 top-level await 同步取得文章內文(見該檔案註解),
           讓 SSG 預渲染時 HTML 真的含有內文而不是空殼;async 元件需要 Suspense 邊界。 -->
      <Suspense>
        <template #default>
          <RouterView />
        </template>
        <template #fallback>
          <div class="max-w-4xl mx-auto px-4 py-12 text-muted-text">載入中…</div>
        </template>
      </Suspense>
    </div>
  </div>
</template>
