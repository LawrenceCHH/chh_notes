<script setup>
import { RouterLink } from 'vue-router';
import { usePosts } from '../composables/usePosts.js';

const { posts } = usePosts();
</script>

<template>
  <main class="max-w-4xl mx-auto px-4 py-12">
    <div class="mb-12">
      <h1 class="text-3xl md:text-4xl font-bold font-serif text-ink mb-3">最新文章</h1>
      <p class="text-muted-text">技術筆記、架構重構與開發實踐記錄</p>
    </div>

    <div class="space-y-8">
      <article
        v-for="post in posts"
        :key="post.id"
        class="border-b border-sand/30 pb-8 last:border-b-0"
      >
        <RouterLink :to="`/posts/${post.id}`" class="group block no-underline">
          <div class="flex flex-wrap items-center gap-3 text-xs text-muted-text mb-2">
            <time :datetime="post.date">{{ post.date }}</time>
            <span>&middot;</span>
            <span>{{ post.readTime }}</span>
          </div>

          <h2
            class="text-2xl font-bold font-serif text-ink group-hover:text-primary transition-colors mb-2"
          >
            {{ post.title }}
          </h2>

          <p v-if="post.subtitle" class="text-muted-text text-sm leading-relaxed mb-3">
            {{ post.subtitle }}
          </p>

          <div v-if="post.tags && post.tags.length" class="flex flex-wrap gap-1.5 mt-3">
            <span
              v-for="tag in post.tags"
              :key="tag"
              class="tag-pill"
            >
              {{ tag }}
            </span>
          </div>
        </RouterLink>
      </article>
    </div>
  </main>
</template>
