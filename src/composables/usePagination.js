import { ref, computed, unref, watch } from 'vue';

export function usePagination(itemsSource, initialPageSize = 10) {
  const currentPage = ref(1);
  const pageSize = ref(initialPageSize);

  const items = computed(() => unref(itemsSource) || []);
  const totalItems = computed(() => items.value.length);
  const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / pageSize.value)));

  // Ensure current page is valid when totalPages changes
  watch(totalPages, (newTotalPages) => {
    if (currentPage.value > newTotalPages) {
      currentPage.value = Math.max(1, newTotalPages);
    }
  });

  const paginatedItems = computed(() => {
    const page = Math.max(1, Math.min(currentPage.value, totalPages.value));
    const start = (page - 1) * pageSize.value;
    const end = start + pageSize.value;
    return items.value.slice(start, end);
  });

  // Calculate page range for pagination controls (ported from the original site's algorithm)
  const pageRange = computed(() => {
    const total = totalPages.value;
    const current = Math.max(1, Math.min(currentPage.value, total));
    const delta = 2;
    const range = [];

    for (let i = 1; i <= total; i++) {
      if (i === 1 || i === total || (i >= current - delta && i <= current + delta)) {
        range.push(i);
      }
    }

    const uniqueRange = [...new Set(range)].sort((a, b) => a - b);
    const pagesWithEllipsis = [];
    let lastNum = 0;

    uniqueRange.forEach((i) => {
      if (lastNum) {
        if (i - lastNum > 1) {
          pagesWithEllipsis.push('...');
        }
      }
      pagesWithEllipsis.push(i);
      lastNum = i;
    });

    return pagesWithEllipsis;
  });

  function goToPage(page) {
    const target = Number(page);
    if (!isNaN(target)) {
      currentPage.value = Math.max(1, Math.min(target, totalPages.value));
    }
  }

  function nextPage() {
    if (currentPage.value < totalPages.value) {
      currentPage.value += 1;
    }
  }

  function prevPage() {
    if (currentPage.value > 1) {
      currentPage.value -= 1;
    }
  }

  function firstPage() {
    currentPage.value = 1;
  }

  function lastPage() {
    currentPage.value = totalPages.value;
  }

  return {
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    paginatedItems,
    pageRange,
    goToPage,
    nextPage,
    prevPage,
    firstPage,
    lastPage,
  };
}
