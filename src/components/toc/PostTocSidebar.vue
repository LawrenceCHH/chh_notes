<script setup>
import { ref, watch, nextTick } from 'vue';

const props = defineProps({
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

const navRef = ref(null);

watch(
  () => props.activeId,
  (newId) => {
    if (!newId || !navRef.value) return;
    nextTick(() => {
      const activeEl = navRef.value?.querySelector('.toc-link.is-active');
      if (!activeEl || !navRef.value) return;

      const containerTop = navRef.value.scrollTop;
      const containerBottom = containerTop + navRef.value.clientHeight;
      const elemTop = activeEl.offsetTop;
      const elemBottom = elemTop + activeEl.offsetHeight;

      if (elemTop < containerTop) {
        navRef.value.scrollTop = elemTop;
      } else if (elemBottom > containerBottom) {
        navRef.value.scrollTop = elemBottom - navRef.value.clientHeight;
      }
    });
  }
);
</script>

<template>
  <nav
    v-if="tocItems.length > 0"
    ref="navRef"
    class="toc-sidebar hidden xl:block"
    aria-label="本文章節"
  >
    <p class="mb-3 text-xs font-bold tracking-wide text-muted-text">本文章節</p>
    <a
      v-for="item in tocItems"
      :key="item.id"
      :href="`#${item.id}`"
      class="toc-link"
      :class="{ 'is-active': activeId === item.id }"
      :data-level="item.level"
      @click.prevent="emit('jump', item.id)"
    >
      {{ item.text }}
    </a>
  </nav>
</template>
