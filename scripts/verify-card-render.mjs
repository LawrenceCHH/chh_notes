#!/usr/bin/env node
/**
 * 渲染回歸驗證腳本：確認搬遷後的渲染器輸出與 travel 原版逐字元相同 (0 diff)。
 * 
 * 對比來源：
 * (a) travel 原版渲染器 /home/lawrencechh/j/travel/assets/create-marked.js
 * (b) chh_notes 搬遷後渲染器 src/utils/markdown.js
 */
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';

// (a) travel 原版渲染器
import { createMarked as createTravelMarked } from '/home/lawrencechh/j/travel/assets/create-marked.js';

// (b) 本專案搬遷後的渲染器
import { createMarked as createChhNotesMarked } from '../src/utils/markdown.js';

const TRAVEL_POSTS_DIR = '/home/lawrencechh/j/travel/src/posts';

const travelMarked = createTravelMarked();
const chhNotesMarked = createChhNotesMarked();

function stripFrontMatter(raw) {
  if (!raw.startsWith('---')) return raw;
  const i = raw.indexOf('---', 3);
  return i === -1 ? raw : raw.slice(i + 3).trim();
}

function firstDiff(a, b, ctx = 100) {
  let i = 0;
  while (i < Math.min(a.length, b.length) && a[i] === b[i]) i++;
  const s = Math.max(0, i - ctx);
  return { index: i, a: a.slice(s, i + ctx), b: b.slice(s, i + ctx) };
}

const files = readdirSync(TRAVEL_POSTS_DIR).filter((f) => f.endsWith('.md'));

if (!files.length) {
  console.error('找不到 travel 文章');
  process.exit(2);
}

let failed = 0;
console.log(`比對 travel 文章渲染結果（travel 原版 vs chh_notes 搬遷版），共 ${files.length} 篇：\n`);

for (const file of files) {
  const postPath = path.join(TRAVEL_POSTS_DIR, file);
  const raw = readFileSync(postPath, 'utf8');
  const body = stripFrontMatter(raw);

  const travelHtml = travelMarked.parse(body);
  const chhHtml = chhNotesMarked.parse(body);

  if (travelHtml === chhHtml) {
    console.log(`  ✅ ${file} —— 0 diff（${chhHtml.length} 字元）`);
  } else {
    failed++;
    const d = firstDiff(travelHtml, chhHtml);
    console.log(`  ❌ ${file} —— 長度 ${travelHtml.length} → ${chhHtml.length}，首個差異在 index ${d.index}`);
    console.log(`     travel:   …${d.a.slice(-160)}`);
    console.log(`     chh_notes: …${d.b.slice(-160)}`);
  }
}

if (failed) {
  console.error(`\n❌ 驗證失敗：${failed} 篇文章渲染輸出不一致！`);
  process.exit(1);
} else {
  console.log('\n✅ 驗證成功：3 篇 travel 文章渲染輸出逐字元完全一致（0 diff）！');
  process.exit(0);
}
