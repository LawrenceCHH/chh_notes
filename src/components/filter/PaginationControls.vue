<script setup>
import { computed } from 'vue';

const props = defineProps({
  currentPage: {
    type: Number,
    required: true,
  },
  totalPages: {
    type: Number,
    required: true,
  },
  forceShow: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['update:currentPage', 'changePage']);

const pages = computed(() => {
  const total = props.totalPages;
  const current = props.currentPage;
  const delta = 2;
  const range = [];

  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
      range.push(i);
    }
  }

  const uniqueRange = [...new Set(range)].sort((a, b) => a - b);
  const result = [];
  let lastNum = 0;

  uniqueRange.forEach((i) => {
    if (lastNum) {
      if (i - lastNum > 1) {
        result.push({ isEllipsis: true, key: `dots-${lastNum}` });
      }
    }
    result.push({ isEllipsis: false, page: i, key: `page-${i}` });
    lastNum = i;
  });

  return result;
});

function selectPage(page) {
  if (page >= 1 && page <= props.totalPages && page !== props.currentPage) {
    emit('update:currentPage', page);
    emit('changePage', page);
  }
}
</script>

<template>
  <nav
    v-if="totalPages > 1 || forceShow"
    class="flex items-center justify-center space-x-1 md:space-x-2 my-8"
    aria-label="分頁導航"
  >
    <!-- First Page (<<) -->
    <button
      type="button"
      :disabled="currentPage === 1"
      class="px-3 py-2 text-sm font-medium rounded transition-colors duration-200 focus:outline-none"
      :class="
        currentPage === 1
          ? 'text-muted opacity-40 cursor-not-allowed'
          : 'text-ink bg-surface border border-sand hover:bg-sand/30 hover:text-primary active:bg-sand/50 cursor-pointer'
      "
      aria-label="第一頁"
      @click="selectPage(1)"
    >
      &laquo;
    </button>

    <!-- Previous Page (<) -->
    <button
      type="button"
      :disabled="currentPage === 1"
      class="px-3 py-2 text-sm font-medium rounded transition-colors duration-200 focus:outline-none"
      :class="
        currentPage === 1
          ? 'text-muted opacity-40 cursor-not-allowed'
          : 'text-ink bg-surface border border-sand hover:bg-sand/30 hover:text-primary active:bg-sand/50 cursor-pointer'
      "
      aria-label="上一頁"
      @click="selectPage(currentPage - 1)"
    >
      &lsaquo;
    </button>

    <!-- Page Numbers & Ellipsis -->
    <template v-for="item in pages" :key="item.key">
      <span
        v-if="item.isEllipsis"
        class="px-2 py-2 text-muted-text text-sm select-none"
      >
        ...
      </span>
      <button
        v-else
        type="button"
        class="px-3 py-2 text-sm font-medium rounded transition-colors duration-200 focus:outline-none"
        :class="
          item.page === currentPage
            ? 'bg-primary text-paper font-bold cursor-default'
            : 'text-ink bg-surface border border-sand hover:bg-sand/30 hover:text-primary active:bg-sand/50 cursor-pointer'
        "
        :aria-current="item.page === currentPage ? 'page' : undefined"
        @click="selectPage(item.page)"
      >
        {{ item.page }}
      </button>
    </template>

    <!-- Next Page (>) -->
    <button
      type="button"
      :disabled="currentPage === totalPages"
      class="px-3 py-2 text-sm font-medium rounded transition-colors duration-200 focus:outline-none"
      :class="
        currentPage === totalPages
          ? 'text-muted opacity-40 cursor-not-allowed'
          : 'text-ink bg-surface border border-sand hover:bg-sand/30 hover:text-primary active:bg-sand/50 cursor-pointer'
      "
      aria-label="下一頁"
      @click="selectPage(currentPage + 1)"
    >
      &rsaquo;
    </button>

    <!-- Last Page (>>) -->
    <button
      type="button"
      :disabled="currentPage === totalPages"
      class="px-3 py-2 text-sm font-medium rounded transition-colors duration-200 focus:outline-none"
      :class="
        currentPage === totalPages
          ? 'text-muted opacity-40 cursor-not-allowed'
          : 'text-ink bg-surface border border-sand hover:bg-sand/30 hover:text-primary active:bg-sand/50 cursor-pointer'
      "
      aria-label="最後一頁"
      @click="selectPage(totalPages)"
    >
      &raquo;
    </button>
  </nav>
</template>
