<script setup>
import { ref, watch, nextTick, onMounted, onUnmounted } from 'vue';

defineProps({
  tocItems: {
    type: Array,
    default: () => [],
  },
  activeId: {
    type: String,
    default: '',
  },
});

const emit = defineEmits(['jump']);

const isOpen = ref(false);
const isFabVisible = ref(false);
const sheetListRef = ref(null);
const sheetRef = ref(null);

let touchStartY = null;

function handleScroll() {
  isFabVisible.value = window.scrollY > 200;
}

function openDrawer() {
  isOpen.value = true;
  document.body.style.overflow = 'hidden';

  nextTick(() => {
    if (!sheetListRef.value) return;
    const activeEl = sheetListRef.value.querySelector('.toc-link.is-active');
    if (!activeEl) return;

    const linkRect = activeEl.getBoundingClientRect();
    const listRect = sheetListRef.value.getBoundingClientRect();
    const delta =
      linkRect.top -
      listRect.top -
      (sheetListRef.value.clientHeight - activeEl.offsetHeight) / 2;
    sheetListRef.value.scrollTop += delta;
  });
}

function closeDrawer() {
  isOpen.value = false;
  document.body.style.overflow = '';
}

function handleItemClick(id) {
  emit('jump', id);
  closeDrawer();
}

function handleKeydown(e) {
  if (e.key === 'Escape' && isOpen.value) {
    closeDrawer();
  }
}

function handleTouchStart(e) {
  if (!sheetListRef.value || sheetListRef.value.scrollTop > 0) {
    touchStartY = null;
    return;
  }
  touchStartY = e.touches[0].clientY;
  if (sheetRef.value) {
    sheetRef.value.style.transition = 'none';
  }
}

function handleTouchMove(e) {
  if (touchStartY === null || !sheetRef.value) return;
  const dy = e.touches[0].clientY - touchStartY;
  if (dy > 0) {
    sheetRef.value.style.transform = `translateY(${dy}px)`;
  }
}

function handleTouchEnd(e) {
  if (touchStartY === null || !sheetRef.value) return;
  const dy = e.changedTouches[0].clientY - touchStartY;
  sheetRef.value.style.transition = '';
  sheetRef.value.style.transform = '';
  if (dy > 80) {
    closeDrawer();
  }
  touchStartY = null;
}

watch(isOpen, (val) => {
  if (!val) {
    document.body.style.overflow = '';
  }
});

onMounted(() => {
  window.addEventListener('scroll', handleScroll, { passive: true });
  document.addEventListener('keydown', handleKeydown);
  handleScroll();
});

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll);
  document.removeEventListener('keydown', handleKeydown);
  document.body.style.overflow = '';
});
</script>

<template>
  <div v-if="tocItems.length > 0" class="xl:hidden">
    <!-- Floating Action Button (FAB) -->
    <button
      type="button"
      class="toc-fab"
      :class="{ 'is-visible': isFabVisible }"
      aria-label="開啟章節目錄"
      @click="openDrawer"
    >
      <svg
        class="h-6 w-6"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h7" />
      </svg>
    </button>

    <!-- Bottom Sheet Scrim / Dialog -->
    <div
      class="toc-sheet-scrim"
      :class="{ 'is-open': isOpen }"
      role="dialog"
      aria-modal="true"
      aria-label="本文章節"
      @click.self="closeDrawer"
    >
      <div
        ref="sheetRef"
        class="toc-sheet"
        @touchstart="handleTouchStart"
        @touchmove="handleTouchMove"
        @touchend="handleTouchEnd"
      >
        <!-- Grabber bar -->
        <div class="flex justify-center pt-3 pb-1 cursor-grab">
          <span class="h-1.5 w-10 rounded-full bg-sand/60"></span>
        </div>

        <div class="px-5 pb-3 flex items-center justify-between border-b border-sand/20">
          <p class="text-base font-bold text-ink">本文章節</p>
          <button
            type="button"
            class="text-muted-text hover:text-ink text-sm font-semibold p-1"
            @click="closeDrawer"
          >
            關閉
          </button>
        </div>

        <ul ref="sheetListRef" class="toc-sheet-list">
          <li v-for="item in tocItems" :key="item.id">
            <a
              :href="`#${item.id}`"
              class="toc-link"
              :class="{ 'is-active': activeId === item.id }"
              :data-level="item.level"
              @click.prevent="handleItemClick(item.id)"
            >
              {{ item.text }}
            </a>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>
