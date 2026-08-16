// 建置後產生 dist/sitemap.xml 與 dist/robots.txt。
//
// 刻意寫成獨立的建置後腳本(而不是掛進 vite-ssg 的 onFinished),原因:
// sitemap/robots 是工作項目 B,即使工作項目 A(vite-ssg)因相容性問題建置失敗,
// 這支腳本仍應該能獨立對著 `vite build` 產生的 dist/ 跑,不讓 B 被 A 拖垮。
//
// 資料來源一律讀 src/data/posts.json(由 generate-posts-metadata.js 產生),不寫死文章清單。
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SITE_URL = 'https://lawrencechh.github.io/chh_notes/';
const POSTS_JSON = path.join(__dirname, '../src/data/posts.json');
const DIST_DIR = path.join(__dirname, '../dist');

if (!existsSync(DIST_DIR)) {
  console.error(`[generate-seo-files] 錯誤:找不到 dist/(${DIST_DIR}),請先跑 build。`);
  process.exit(1);
}

const posts = JSON.parse(readFileSync(POSTS_JSON, 'utf8'));

function xmlEscape(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const staticUrls = [
  { loc: SITE_URL, changefreq: 'weekly', priority: '1.0' },
  { loc: `${SITE_URL}posts`, changefreq: 'weekly', priority: '0.8' },
  { loc: `${SITE_URL}contact`, changefreq: 'monthly', priority: '0.3' },
];

const postUrls = posts
  .filter((p) => !p.noindex)
  .map((p) => ({
    loc: `${SITE_URL}posts/${p.slug}`,
    lastmod: p.updatedDate || p.date || undefined,
    changefreq: 'monthly',
    priority: '0.6',
  }));

const allUrls = [...staticUrls, ...postUrls];

const urlEntries = allUrls
  .map((u) => {
    const lines = [`  <url>`, `    <loc>${xmlEscape(u.loc)}</loc>`];
    if (u.lastmod) lines.push(`    <lastmod>${xmlEscape(u.lastmod)}</lastmod>`);
    if (u.changefreq) lines.push(`    <changefreq>${u.changefreq}</changefreq>`);
    if (u.priority) lines.push(`    <priority>${u.priority}</priority>`);
    lines.push(`  </url>`);
    return lines.join('\n');
  })
  .join('\n');

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>\n`;

writeFileSync(path.join(DIST_DIR, 'sitemap.xml'), sitemap, 'utf8');

const robots = `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}sitemap.xml\n`;

writeFileSync(path.join(DIST_DIR, 'robots.txt'), robots, 'utf8');

const skipped = posts.filter((p) => p.noindex).map((p) => p.slug);
console.log(
  `[generate-seo-files] sitemap.xml 產生完成,共 ${allUrls.length} 條網址(文章 ${postUrls.length} 篇${skipped.length ? `,排除 noindex: ${skipped.join(', ')}` : ''})。robots.txt 已寫入。`
);
