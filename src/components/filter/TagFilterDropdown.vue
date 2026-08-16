<script setup>
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  modelValue: {
    type: Array,
    default: () => [],
  },
  tags: {
    type: Array,
    default: () => [],
  },
  tagCounts: {
    type: Object,
    default: () => ({}),
  },
});

const emit = defineEmits(['update:modelValue', 'change']);

const isOpen = ref(false);
const dropdownRef = ref(null);
const tempSelected = ref([...props.modelValue]);

watch(
  () => props.modelValue,
  (val) => {
    tempSelected.value = [...(val || [])];
  }
);

const selectedCount = computed(() => props.modelValue.length);

function toggleDropdown() {
  if (isOpen.value) {
    closeDropdown();
  } else {
    openDropdown();
  }
}

function openDropdown() {
  tempSelected.value = [...props.modelValue];
  isOpen.value = true;
}

function closeDropdown() {
  isOpen.value = false;
}

function isChecked(tag) {
  return tempSelected.value.includes(tag);
}

function toggleTagCheckbox(tag) {
  const idx = tempSelected.value.indexOf(tag);
  if (idx === -1) {
    tempSelected.value.push(tag);
  } else {
    tempSelected.value.splice(idx, 1);
  }
}

function handleConfirm() {
  emit('update:modelValue', [...tempSelected.value]);
  emit('change', [...tempSelected.value]);
  closeDropdown();
}

function handleClear() {
  tempSelected.value = [];
}

function handleClickOutside(event) {
  if (dropdownRef.value && !dropdownRef.value.contains(event.target)) {
    closeDropdown();
  }
}

function handleKeydown(event) {
  if (event.key === 'Escape' && isOpen.value) {
    closeDropdown();
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside);
  document.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
  document.removeEventListener('keydown', handleKeydown);
});
</script>

<template>
  <div ref="dropdownRef" class="relative inline-block w-full">
    <!-- Dropdown Button -->
    <button
      type="button"
      id="tag-dropdown-btn"
      class="inline-flex w-full justify-between items-center gap-x-1.5 rounded bg-surface px-3 py-2 text-sm font-semibold text-ink shadow-sm border border-sand hover:bg-sand/20 cursor-pointer focus:outline-none focus-visible:ring-1 focus-visible:ring-primary transition-colors"
      :aria-expanded="isOpen"
      aria-haspopup="true"
      @click="toggleDropdown"
    >
      <span>篩選標籤 (<span>{{ selectedCount }}</span>)</span>
      <svg
        class="h-4 w-4 text-muted-text transition-transform duration-200"
        :class="{ 'rotate-180': isOpen }"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
      </svg>
    </button>

    <!-- Dropdown Menu -->
    <div
      v-if="isOpen"
      id="tag-dropdown-menu"
      class="absolute left-0 z-50 mt-2 w-64 max-w-[calc(100vw-2.5rem)] origin-top-left rounded-md bg-surface shadow-lg ring-1 ring-sand/40 focus:outline-none p-4 transition-all"
    >
      <div class="max-h-48 overflow-y-auto space-y-2 pr-1" id="tag-checkbox-list">
        <label
          v-for="tag in tags"
          :key="tag"
          class="flex items-center justify-between text-xs font-semibold text-ink cursor-pointer hover:bg-sand/20 p-1.5 rounded transition-colors duration-150"
        >
          <span class="flex items-center gap-2">
            <input
              type="checkbox"
              :value="tag"
              :checked="isChecked(tag)"
              class="tag-checkbox rounded text-primary focus:ring-primary cursor-pointer"
              @change="toggleTagCheckbox(tag)"
            />
            <span>{{ tag }}</span>
          </span>
          <span class="text-muted-text font-mono">({{ tagCounts[tag] || 0 }})</span>
        </label>

        <p v-if="!tags.length" class="text-xs text-muted-text py-2 text-center">
          無可選標籤
        </p>
      </div>

      <!-- Footer Actions -->
      <div class="flex items-center justify-between border-t border-sand/40 pt-3 mt-3">
        <button
          type="button"
          id="clear-tags-btn"
          class="text-xs font-bold text-muted-text hover:text-primary cursor-pointer focus:outline-none transition-colors"
          @click="handleClear"
        >
          清除標籤
        </button>
        <button
          type="button"
          id="confirm-tags-btn"
          class="text-xs font-bold text-muted-text hover:text-primary cursor-pointer focus:outline-none transition-colors"
          @click="handleConfirm"
        >
          確定
        </button>
      </div>
    </div>
  </div>
</template>
