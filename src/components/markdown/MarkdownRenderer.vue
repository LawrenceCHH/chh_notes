<script setup>
import { computed } from 'vue';
import { createMarked } from '../../utils/markdown.js';

const props = defineProps({
  content: {
    type: String,
    default: '',
  },
  // Obsidian 筆記的 cssclass front matter，掛在容器上以維持原筆記排版。
  cssclass: {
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

// 文章標題由 PostDetailView 自己渲染。Obsidian 筆記習慣在正文開頭再寫一次
// H1，直接渲染會讓標題在頁面上出現兩次，所以這裡把開頭那一行 H1 去掉。
function stripLeadingH1(body) {
  return body.replace(/^#\s+.*(\r?\n)+/, '');
}

const renderedHtml = computed(() => {
  if (!props.content) return '';
  const body = stripLeadingH1(stripFrontMatter(props.content));
  return marked.parse(body);
});
</script>

<template>
  <div :class="['markdown-body', 'prose', 'max-w-none', cssclass]" v-html="renderedHtml"></div>
</template>
