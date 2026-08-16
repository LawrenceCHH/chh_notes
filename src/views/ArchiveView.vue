<script setup>
import { RouterLink } from 'vue-router';
import { usePosts } from '../composables/usePosts.js';

const { posts } = usePosts();
</script>

<template>
  <main class="max-w-4xl mx-auto px-4 py-12">
    <div class="mb-12">
      <h1 class="text-3xl md:text-4xl font-bold font-serif text-ink mb-3">文章歸檔</h1>
      <p class="text-muted-text">全部技術文章索引清單</p>
    </div>

    <div class="space-y-6">
      <div
        v-for="post in posts"
        :key="post.id"
        class="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-sand/20 pb-4 last:border-b-0 gap-2"
      >
        <div class="flex-1">
          <RouterLink
            :to="`/posts/${post.id}`"
            class="text-lg font-serif font-bold text-ink hover:text-primary transition-colors no-underline block"
          >
            {{ post.title }}
          </RouterLink>
          <div v-if="post.tags && post.tags.length" class="flex flex-wrap gap-1.5 mt-2">
            <span
              v-for="tag in post.tags"
              :key="tag"
              class="tag-pill"
            >
              {{ tag }}
            </span>
          </div>
        </div>

        <div class="text-xs text-muted-text sm:text-right shrink-0">
          <time :datetime="post.date">{{ post.date }}</time>
          <div class="mt-0.5">{{ post.readTime }}</div>
        </div>
      </div>
    </div>
  </main>
</template>
