<script setup>
import { computed, nextTick, ref, watch, watchEffect } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { usePost, loadPostContent } from '../composables/usePosts.js';
import { useToc } from '../composables/useToc.js';
import MarkdownRenderer from '../components/markdown/MarkdownRenderer.vue';
import PostTocSidebar from '../components/toc/PostTocSidebar.vue';
import PostTocDrawer from '../components/toc/PostTocDrawer.vue';
import PostNavigation from '../components/post/PostNavigation.vue';

const route = useRoute();
const router = useRouter();

const contentContainerRef = ref(null);

const postData = computed(() => {
  const slug = String(route.params.slug || '');
  return usePost(slug);
});

const { tocItems, activeId, smoothJump, refresh } = useToc(contentContainerRef);

watchEffect(() => {
  if (!postData.value.post) {
    router.replace({ name: 'not-found' });
  }
});

// 文章原文改成點進來才下載,所以先清空再填,避免看到上一篇的殘留內容。
const content = ref('');

watch(
  () => route.params.slug,
  async (slug) => {
    content.value = '';
    if (!slug) return;
    const loaded = await loadPostContent(String(slug));
    // 載入期間使用者可能已經換到別篇,結果過期就丟掉。
    if (String(route.params.slug) !== String(slug)) return;
    content.value = loaded;
    await nextTick();
    refresh();
  },
  { immediate: true }
);
</script>

<template>
  <main v-if="postData.post" class="relative max-w-4xl mx-auto px-4 py-12">
    <!-- Desktop TOC Sidebar -->
    <PostTocSidebar
      :toc-items="tocItems"
      :active-id="activeId"
      @jump="smoothJump"
    />

    <!-- Header Section -->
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

    <!-- Markdown Content Container -->
    <div ref="contentContainerRef" id="post-content">
      <MarkdownRenderer :content="content" :cssclass="postData.post.cssclass || ''" />
    </div>

    <!-- Prev / Next Post Navigation -->
    <PostNavigation
      :prev-post="postData.prevPost"
      :next-post="postData.nextPost"
    />

    <!-- Mobile TOC Drawer + FAB Button -->
    <PostTocDrawer
      :toc-items="tocItems"
      :active-id="activeId"
      @jump="smoothJump"
    />
  </main>
</template>
