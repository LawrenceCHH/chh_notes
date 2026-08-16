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
  const post = postsData.find((p) => p.id === slug) || null;
  if (!post) {
    return {
      post: null,
      content: '',
    };
  }

  // Find corresponding raw markdown file
  const matchedKey = Object.keys(markdownFiles).find(
    (key) => key === `../posts/${slug}.md` || key.endsWith(`/${slug}.md`)
  );
  const content = matchedKey ? markdownFiles[matchedKey] : '';

  return {
    post,
    content,
  };
}
