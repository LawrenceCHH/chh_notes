<script setup>
defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  placeholder: {
    type: String,
    default: '標題、副標或標籤...',
  },
});

const emit = defineEmits(['update:modelValue', 'clear']);

function handleInput(e) {
  emit('update:modelValue', e.target.value);
}

function handleClear() {
  emit('update:modelValue', '');
  emit('clear');
}
</script>

<template>
  <div class="relative w-full">
    <svg
      class="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-text"
      fill="none"
      stroke="currentColor"
      stroke-width="2"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      <circle cx="11" cy="11" r="7" />
      <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35" />
    </svg>

    <input
      type="text"
      id="search-input"
      :value="modelValue"
      :placeholder="placeholder"
      class="w-full rounded border border-sand bg-surface pl-9 pr-8 py-2 text-sm focus:border-primary focus:outline-none text-ink shadow-sm transition-colors placeholder:text-muted-text/70"
      @input="handleInput"
    />

    <button
      v-if="modelValue"
      type="button"
      class="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-text hover:text-ink cursor-pointer p-0.5"
      aria-label="清除搜尋"
      @click="handleClear"
    >
      <svg
        class="h-3.5 w-3.5"
        fill="none"
        stroke="currentColor"
        stroke-width="2"
        viewBox="0 0 24 24"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
      </svg>
    </button>
  </div>
</template>
