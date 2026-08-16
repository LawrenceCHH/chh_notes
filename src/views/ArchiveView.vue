<script setup>
import { watch, onMounted } from 'vue';
import { useRoute, useRouter, RouterLink } from 'vue-router';
import { useSeoMeta } from '@unhead/vue';
import { usePosts } from '../composables/usePosts.js';
import { usePostFilter } from '../composables/usePostFilter.js';
import { usePagination } from '../composables/usePagination.js';
import TagFilterDropdown from '../components/filter/TagFilterDropdown.vue';
import SearchBox from '../components/filter/SearchBox.vue';
import PaginationControls from '../components/filter/PaginationControls.vue';

useSeoMeta({
  title: 'chh_notes 技術筆記｜文章歸檔',
  description: '全部技術文章索引清單,可依標籤篩選與搜尋。',
});

const route = useRoute();
const router = useRouter();
const { posts } = usePosts();

const {
  selectedTags,
  searchQuery,
  tagCounts,
  availableTags,
  filteredPosts,
  toggleTag,
} = usePostFilter(posts);

const {
  currentPage,
  totalPages,
  paginatedItems,
  goToPage,
} = usePagination(filteredPosts, 10);

function syncFromRoute() {
  const q = route.query.q ? String(route.query.q) : '';
  const tagParam = route.query.tag;
  let tags = [];
  if (Array.isArray(tagParam)) {
    tags = tagParam.map(String).filter(Boolean);
  } else if (typeof tagParam === 'string' && tagParam.trim()) {
    tags = tagParam.split(',').map((t) => t.trim()).filter(Boolean);
  }
  const page = parseInt(route.query.page, 10) || 1;

  searchQuery.value = q;
  selectedTags.value = tags;
  goToPage(page);
}

function syncToRoute() {
  const query = {};
  if (searchQuery.value.trim()) {
    query.q = searchQuery.value.trim();
  }
  if (selectedTags.value.length > 0) {
    query.tag = selectedTags.value.join(',');
  }
  if (currentPage.value > 1) {
    query.page = String(currentPage.value);
  }

  // Only update if query changed
  const currentQ = route.query.q || '';
  const currentTag = route.query.tag || '';
  const currentPageStr = route.query.page || '';
  const newQ = query.q || '';
  const newTag = query.tag || '';
  const newPageStr = query.page || '';

  if (currentQ !== newQ || currentTag !== newTag || currentPageStr !== newPageStr) {
    router.replace({ query });
  }
}

watch([searchQuery, selectedTags], () => {
  goToPage(1);
  syncToRoute();
});

watch(currentPage, () => {
  syncToRoute();
});

watch(
  () => route.query,
  () => {
    syncFromRoute();
  }
);

onMounted(() => {
  syncFromRoute();
});
</script>

<template>
  <main class="max-w-4xl mx-auto px-4 py-12">
    <div class="mb-8">
      <h1 class="text-3xl md:text-4xl font-bold font-serif text-ink mb-3">文章歸檔</h1>
      <p class="text-muted-text">全部技術文章索引清單</p>
    </div>

    <!-- Filter and Search Controls -->
    <div class="mb-8 p-4 rounded-lg bg-surface border border-sand/40 shadow-sm space-y-4">
      <div class="grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
        <div class="sm:col-span-4">
          <TagFilterDropdown
            v-model="selectedTags"
            :tags="availableTags"
            :tag-counts="tagCounts"
          />
        </div>
        <div class="sm:col-span-8">
          <SearchBox v-model="searchQuery" />
        </div>
      </div>

      <div class="flex items-center justify-between text-xs text-muted-text pt-2 border-t border-sand/20">
        <div>
          <span>共 </span>
          <span class="font-bold text-ink" id="result-count">{{ filteredPosts.length }}</span>
          <span> 篇相關文章</span>
        </div>
        <button
          v-if="selectedTags.length > 0 || searchQuery"
          type="button"
          class="text-xs text-primary hover:underline cursor-pointer font-medium"
          @click="selectedTags = []; searchQuery = ''"
        >
          重設所有篩選
        </button>
      </div>
    </div>

    <!-- Posts List -->
    <div v-if="paginatedItems.length > 0" class="space-y-6">
      <div
        v-for="post in paginatedItems"
        :key="post.slug || post.id"
        class="flex flex-col sm:flex-row sm:items-baseline justify-between border-b border-sand/20 pb-4 last:border-b-0 gap-2"
      >
        <div class="flex-1">
          <RouterLink
            :to="`/posts/${post.slug || post.id}`"
            class="text-lg font-serif font-bold text-ink hover:text-primary transition-colors no-underline block"
          >
            {{ post.title }}
          </RouterLink>
          <div v-if="post.tags && post.tags.length" class="flex flex-wrap gap-1.5 mt-2">
            <button
              v-for="tag in post.tags"
              :key="tag"
              type="button"
              class="tag-pill cursor-pointer hover:bg-sand/40 transition-colors"
              :class="{ 'bg-primary text-paper font-semibold': selectedTags.includes(tag) }"
              @click="toggleTag(tag)"
            >
              {{ tag }}
            </button>
          </div>
        </div>

        <div class="text-xs text-muted-text sm:text-right shrink-0">
          <time :datetime="post.date">{{ post.date }}</time>
          <div class="mt-0.5">{{ post.readTime }}</div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div
      v-else
      class="py-16 text-center text-muted-text border border-sand/30 rounded-md bg-surface my-6"
    >
      <p class="text-base font-bold text-ink mb-1">找不到符合的文章</p>
      <p class="text-sm">試試調整標籤或清除搜尋關鍵字</p>
    </div>

    <!-- Pagination Controls -->
    <PaginationControls
      v-if="totalPages > 1"
      v-model:current-page="currentPage"
      :total-pages="totalPages"
    />
  </main>
</template>
