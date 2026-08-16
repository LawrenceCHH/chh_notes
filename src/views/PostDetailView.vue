<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <main class="max-w-4xl mx-auto px-4 py-8">
    <h1 class="text-3xl font-bold text-ink">文章內頁</h1>
    <p class="mt-4 text-muted-text">
      目前文章 slug:
      <span class="font-mono font-semibold text-primary">{{ route.params.slug }}</span>
    </p>
  </main>
</template>
