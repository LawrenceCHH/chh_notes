<script setup>
import { RouterLink, RouterView } from 'vue-router'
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
      <RouterView />
    </div>
  </div>
</template>
