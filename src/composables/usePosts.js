import postsData from '../data/posts.json';

// 非 eager:每篇文章的原文各自切成獨立 chunk,點進哪一篇才下載哪一篇。
// 若改成 eager,全部文章原文會被打包進主 bundle,長文會拖慢每一次首次載入。
const markdownFiles = import.meta.glob('../posts/*.md', {
  query: '?raw',
  import: 'default',
});

function matchMarkdownKey(post, slug) {
  return Object.keys(markdownFiles).find((key) => {
    if (post?.filename && key.endsWith(`/${post.filename}`)) {
      return true;
    }
    if (post?.markdownPath && key.endsWith(post.markdownPath.replace(/^src\/posts\//, ''))) {
      return true;
    }
    return key === `../posts/${slug}.md` || key.endsWith(`/${slug}.md`);
  });
}

// 取單篇文章原文。回傳 Promise,呼叫端自行決定何時把結果放進畫面。
export async function loadPostContent(slug) {
  const post = postsData.find((p) => p.slug === slug || p.id === slug) || null;
  if (!post) return '';
  const matchedKey = matchMarkdownKey(post, slug);
  if (!matchedKey) return '';
  return markdownFiles[matchedKey]();
}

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
      prevPost: null,
      nextPost: null,
    };
  }

  const index = postsData.findIndex((p) => p.slug === post.slug || p.id === post.id);
  const nextPost = index > 0 ? postsData[index - 1] : null; // Newer post
  const prevPost = index !== -1 && index < postsData.length - 1 ? postsData[index + 1] : null; // Older post

  return {
    post,
    prevPost,
    nextPost,
  };
}
