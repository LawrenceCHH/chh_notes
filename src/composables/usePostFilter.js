import { ref, computed, unref } from 'vue';

export function usePostFilter(postsSource) {
  const selectedTags = ref([]);
  const searchQuery = ref('');

  const allPosts = computed(() => unref(postsSource) || []);

  // Calculate tag counts across all posts
  const tagCounts = computed(() => {
    const counts = {};
    allPosts.value.forEach((post) => {
      if (Array.isArray(post.tags)) {
        post.tags.forEach((tag) => {
          const t = String(tag).trim();
          if (t) {
            counts[t] = (counts[t] || 0) + 1;
          }
        });
      }
    });
    return counts;
  });

  const availableTags = computed(() => {
    return Object.keys(tagCounts.value).sort();
  });

  const filteredPosts = computed(() => {
    const q = searchQuery.value.trim().toLowerCase();
    const tags = selectedTags.value;

    return allPosts.value.filter((post) => {
      // Tag matching (OR logic: post must have at least one selected tag if tags are selected)
      let tagMatch = true;
      if (tags.length > 0) {
        const postTags = Array.isArray(post.tags) ? post.tags : [];
        tagMatch = tags.some((tag) => postTags.includes(tag));
      }

      // Keyword matching: title, subtitle, tags
      let keywordMatch = true;
      if (q) {
        const title = (post.title || '').toLowerCase();
        const subtitle = (post.subtitle || '').toLowerCase();
        const tagsStr = (Array.isArray(post.tags) ? post.tags.join(' ') : '').toLowerCase();
        keywordMatch = title.includes(q) || subtitle.includes(q) || tagsStr.includes(q);
      }

      return tagMatch && keywordMatch;
    });
  });

  function toggleTag(tag) {
    const index = selectedTags.value.indexOf(tag);
    if (index === -1) {
      selectedTags.value = [...selectedTags.value, tag];
    } else {
      selectedTags.value = selectedTags.value.filter((t) => t !== tag);
    }
  }

  function setTags(tags) {
    selectedTags.value = Array.isArray(tags) ? [...tags] : [];
  }

  function clearTags() {
    selectedTags.value = [];
  }

  function setSearchQuery(q) {
    searchQuery.value = q || '';
  }

  return {
    selectedTags,
    searchQuery,
    tagCounts,
    availableTags,
    filteredPosts,
    toggleTag,
    setTags,
    clearTags,
    setSearchQuery,
  };
}
