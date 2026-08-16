import postsData from '../data/posts.json';

const markdownFiles = import.meta.glob('../posts/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
});

export function usePosts() {
  // postsData is pre-sorted from newest to oldest by generate-posts-metadata.js
  return {
    posts: postsData,
  };
}

export function usePost(slug) {
  const post = postsData.find((p) => p.slug === slug || p.id === slug) || null;
  if (!post) {
    return {
      post: null,
      content: '',
      prevPost: null,
      nextPost: null,
    };
  }

  // Find corresponding raw markdown file
  const matchedKey = Object.keys(markdownFiles).find((key) => {
    if (post.filename && key.endsWith(`/${post.filename}`)) {
      return true;
    }
    if (post.markdownPath && key.endsWith(post.markdownPath.replace(/^src\/posts\//, ''))) {
      return true;
    }
    return key === `../posts/${slug}.md` || key.endsWith(`/${slug}.md`);
  });
  const content = matchedKey ? markdownFiles[matchedKey] : '';

  const index = postsData.findIndex((p) => p.slug === post.slug || p.id === post.id);
  const nextPost = index > 0 ? postsData[index - 1] : null; // Newer post
  const prevPost = index !== -1 && index < postsData.length - 1 ? postsData[index + 1] : null; // Older post

  return {
    post,
    content,
    prevPost,
    nextPost,
  };
}
