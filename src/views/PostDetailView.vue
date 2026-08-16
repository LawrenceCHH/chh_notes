<script setup>
import { computed, watchEffect } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { usePost } from '../composables/usePosts.js';
import MarkdownRenderer from '../components/markdown/MarkdownRenderer.vue';

const route = useRoute();
const router = useRouter();

const postData = computed(() => {
  const slug = String(route.params.slug || '');
  return usePost(slug);
});

watchEffect(() => {
  if (!postData.value.post) {
    router.replace({ name: 'not-found' });
  }
});
</script>

<template>
  <main v-if="postData.post" class="max-w-4xl mx-auto px-4 py-12">
    <header class="mb-10 pb-8 border-b border-sand/40">
      <div class="flex flex-wrap items-center gap-3 text-sm text-muted-text mb-4">
        <time :datetime="postData.post.date">{{ postData.post.date }}</time>
        <span>&middot;</span>
        <span class="reading-time">{{ postData.post.readTime }}</span>
      </div>

      <h1 class="text-3xl sm:text-4xl md:text-5xl font-serif font-bold text-ink mb-4 leading-tight">
        {{ postData.post.title }}
      </h1>

      <p v-if="postData.post.subtitle" class="text-lg text-muted-text leading-relaxed mb-6 font-serif">
        {{ postData.post.subtitle }}
      </p>

      <div v-if="postData.post.tags && postData.post.tags.length" class="flex flex-wrap gap-2">
        <span
          v-for="tag in postData.post.tags"
          :key="tag"
          class="tag-pill"
        >
          {{ tag }}
        </span>
      </div>
    </header>

    <MarkdownRenderer :content="postData.content" />
  </main>
</template>
