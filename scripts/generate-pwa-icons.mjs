// 產生 PWA 佔位圖示（192x192 / 512x512）。
//
// 這是「佔位圖示」，不是正式設計：底色用 main.css 的 --color-primary（#6f675b），
// 中間放白色文字 "CN"，用純 Node 內建模組（zlib + 手刻 5x7 點陣字）畫出 PNG，
// 不依賴任何外部繪圖套件。日後有正式 Logo 設計時直接覆蓋
// public/img/icons/icon-192.png 與 icon-512.png 即可，不需要改這支腳本或任何設定。
//
// 這支腳本是一次性工具，不掛進 npm run build，避免每次建置都重算覆蓋掉未來換上的正式圖示。
import { deflateSync } from 'node:zlib';
import { writeFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// ---- 極簡 PNG encoder（RGBA, 8-bit, no interlace）----

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, rgba) {
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // bit depth
  ihdrData[9] = 6; // color type: RGBA
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace
  const ihdr = chunk('IHDR', ihdrData);

  const stride = width * 4;
  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0; // filter type: None
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, y * stride + stride);
  }
  const idat = chunk('IDAT', deflateSync(raw, { level: 9 }));
  const iend = chunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdr, idat, iend]);
}

// ---- 5x7 點陣字（僅需要 C / N）----
const FONT = {
  C: ['01110', '10001', '10000', '10000', '10000', '10001', '01110'],
  N: ['10001', '11001', '10101', '10101', '10011', '10001', '10001'],
};

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function generateIcon(size, bgHex, fgHex, outPath) {
  const [br, bgc, bb] = hexToRgb(bgHex);
  const [fr, fg, fb] = hexToRgb(fgHex);

  const buf = Buffer.alloc(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    buf[i * 4] = br;
    buf[i * 4 + 1] = bgc;
    buf[i * 4 + 2] = bb;
    buf[i * 4 + 3] = 255;
  }

  const glyphs = ['C', 'N'];
  const glyphCols = 5;
  const glyphRows = 7;
  const gap = 1;
  const totalCols = glyphCols * glyphs.length + gap * (glyphs.length - 1);
  const scale = Math.max(1, Math.floor((size * 0.55) / totalCols));
  const textWidth = totalCols * scale;
  const textHeight = glyphRows * scale;
  const startX = Math.floor((size - textWidth) / 2);
  const startY = Math.floor((size - textHeight) / 2);

  let colOffset = 0;
  for (const g of glyphs) {
    const rows = FONT[g];
    for (let ry = 0; ry < glyphRows; ry++) {
      for (let rx = 0; rx < glyphCols; rx++) {
        if (rows[ry][rx] !== '1') continue;
        const px0 = startX + (colOffset + rx) * scale;
        const py0 = startY + ry * scale;
        for (let dy = 0; dy < scale; dy++) {
          for (let dx = 0; dx < scale; dx++) {
            const px = px0 + dx;
            const py = py0 + dy;
            if (px < 0 || py < 0 || px >= size || py >= size) continue;
            const idx = (py * size + px) * 4;
            buf[idx] = fr;
            buf[idx + 1] = fg;
            buf[idx + 2] = fb;
            buf[idx + 3] = 255;
          }
        }
      }
    }
    colOffset += glyphCols + gap;
  }

  const png = encodePNG(size, size, buf);
  writeFileSync(outPath, png);
  console.log(`[generate-pwa-icons] 產生 ${outPath}（${png.length} bytes）`);
}

const PRIMARY = '#6f675b'; // main.css --color-primary
const WHITE = '#ffffff';
const outDir = path.join(__dirname, '../public/img/icons');
mkdirSync(outDir, { recursive: true });

generateIcon(192, PRIMARY, WHITE, path.join(outDir, 'icon-192.png'));
generateIcon(512, PRIMARY, WHITE, path.join(outDir, 'icon-512.png'));
