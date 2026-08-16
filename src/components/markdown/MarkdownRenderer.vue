<script setup>
import { computed } from 'vue';
import { createMarked } from '../../utils/markdown.js';

const props = defineProps({
  content: {
    type: String,
    default: '',
  },
});

const marked = createMarked();

function stripFrontMatter(raw) {
  if (!raw.startsWith('---')) return raw;
  const i = raw.indexOf('---', 3);
  return i === -1 ? raw : raw.slice(i + 3).trim();
}

const renderedHtml = computed(() => {
  if (!props.content) return '';
  const body = stripFrontMatter(props.content);
  return marked.parse(body);
});
</script>

<template>
  <div class="markdown-body prose max-w-none" v-html="renderedHtml"></div>
</template>
