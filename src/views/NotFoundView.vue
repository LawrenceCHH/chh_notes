<script setup>
import { RouterLink } from 'vue-router';
import { useSeoMeta } from '@unhead/vue';

useSeoMeta({
  title: 'chh_notes 技術筆記｜找不到頁面',
  robots: 'noindex, nofollow',
});
</script>

<template>
  <main class="max-w-4xl mx-auto px-4 py-8">
    <h1 class="text-3xl font-bold text-ink">404 - 找不到頁面</h1>
    <p class="mt-4 text-muted-text">您所請求的頁面不存在。</p>
    <RouterLink
      to="/"
      class="mt-6 inline-block text-primary hover:underline font-semibold"
    >
      回首頁
    </RouterLink>
  </main>
</template>
