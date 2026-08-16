<script setup>
import { computed, nextTick, ref, watch, watchEffect } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useSeoMeta, useHead } from '@unhead/vue';
import { usePost, loadPostContent } from '../composables/usePosts.js';
import { useToc } from '../composables/useToc.js';
import MarkdownRenderer from '../components/markdown/MarkdownRenderer.vue';
import PostTocSidebar from '../components/toc/PostTocSidebar.vue';
import PostTocDrawer from '../components/toc/PostTocDrawer.vue';
import PostNavigation from '../components/post/PostNavigation.vue';

const SITE_URL = 'https://lawrencechh.github.io/chh_notes/';
const DEFAULT_OG_IMAGE = `${SITE_URL}img/icons/icon-512.png`;

function resolveOgImage(background) {
  if (!background) return DEFAULT_OG_IMAGE;
  return `${SITE_URL}${String(background).replace(/^\/+/, '')}`;
}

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

// 文章原文改成點進來才下載。這裡用 top-level await 在元件的 setup 階段就同步
// 取得「當下這個 slug」的內文,讓元件變成 async component:
// - SSG(vite-ssg)在 Node 端 renderToString 時會等待這個 Promise resolve 完才輸出
//   HTML,產生出來的靜態頁才真的含有文章內文,不是空殼(見 src/App.vue 的 <Suspense>)。
// - 換頁到別篇文章(上一篇/下一篇連結)不會重新建立這個元件實例,setup 不會重跑,
//   靠下面的 watch 負責重新載入,這段只在瀏覽器端執行,不影響 SSG 輸出。
// 動態 import 逐篇切 chunk 的行為不變(見 usePosts.js 的註解),沒有改回 eager。
const initialSlug = String(route.params.slug || '');
const content = ref(initialSlug ? await loadPostContent(initialSlug) : '');

watch(
  () => route.params.slug,
  async (slug) => {
    const slugStr = String(slug || '');
    if (slugStr === initialSlug) return; // 元件掛載當下那篇已經在上面載入過了
    content.value = '';
    if (!slugStr) return;
    const loaded = await loadPostContent(slugStr);
    // 載入期間使用者可能已經換到別篇,結果過期就丟掉。
    if (String(route.params.slug) !== slugStr) return;
    content.value = loaded;
    await nextTick();
    refresh();
  }
);

useSeoMeta({
  title: () => postData.value.post?.title || 'chh_notes 技術筆記',
  description: () => postData.value.post?.subtitle || '',
  ogTitle: () => postData.value.post?.title || '',
  ogDescription: () => postData.value.post?.subtitle || '',
  ogType: 'article',
  ogUrl: () => `${SITE_URL}posts/${postData.value.post?.slug || ''}`,
  ogImage: () => resolveOgImage(postData.value.post?.background),
  twitterCard: 'summary_large_image',
  twitterTitle: () => postData.value.post?.title || '',
  twitterDescription: () => postData.value.post?.subtitle || '',
});

// 單篇排除索引(noindex front matter)。預設全部照常索引,見 posts.json 的 noindex 欄位。
useHead({
  meta: () =>
    postData.value.post?.noindex ? [{ name: 'robots', content: 'noindex, nofollow' }] : [],
});
</script>

<template>
  <main v-if="postData.post" class="relative max-w-4xl xl:max-w-3xl mx-auto px-4 py-12">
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
