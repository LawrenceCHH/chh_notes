<script setup>
import { RouterLink } from 'vue-router';

defineProps({
  prevPost: {
    type: Object,
    default: null,
  },
  nextPost: {
    type: Object,
    default: null,
  },
});
</script>

<template>
  <nav v-if="prevPost || nextPost" class="post-nav my-12 pt-8 border-t border-sand/40" aria-label="相鄰文章導航">
    <!-- Prev Post (Older) -->
    <div class="post-nav-cell--prev">
      <RouterLink
        v-if="prevPost"
        :to="`/posts/${prevPost.slug || prevPost.id}`"
        class="post-nav-link group"
        rel="prev"
      >
        <span class="post-nav-label flex items-center gap-1">
          <span class="post-nav-arrow post-nav-arrow--prev" aria-hidden="true">&larr;</span>
          <span>上一篇</span>
        </span>
        <span class="post-nav-title group-hover:text-primary transition-colors">
          {{ prevPost.title }}
        </span>
      </RouterLink>
    </div>

    <!-- Next Post (Newer) -->
    <div class="post-nav-cell--next">
      <RouterLink
        v-if="nextPost"
        :to="`/posts/${nextPost.slug || nextPost.id}`"
        class="post-nav-link group"
        rel="next"
      >
        <span class="post-nav-label flex items-center justify-end gap-1">
          <span>下一篇</span>
          <span class="post-nav-arrow post-nav-arrow--next" aria-hidden="true">&rarr;</span>
        </span>
        <span class="post-nav-title group-hover:text-primary transition-colors">
          {{ nextPost.title }}
        </span>
      </RouterLink>
    </div>
  </nav>
</template>
