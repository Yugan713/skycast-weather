// Generates PNG app icons with no dependencies.  Usage: node tools/make-icons.js
const fs = require('fs'), path = require('path'), zlib = require('zlib');

const crcTable = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = buf => { let c = 0xffffffff; for (const b of buf) c = crcTable[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(td));
  return Buffer.concat([len, td, crc]);
}
function png(size, pixel) {
  const raw = Buffer.alloc((size * 4 + 1) * size);
  for (let y = 0; y < size; y++) {
    raw[y * (size * 4 + 1)] = 0;
    for (let x = 0; x < size; x++) {
      const [r, g, b, a] = pixel(x, y);
      raw.set([r, g, b, a], y * (size * 4 + 1) + 1 + x * 4);
    }
  }
  const ihdr = Buffer.alloc(13); ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4); ihdr.set([8, 6, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', zlib.deflateSync(raw)), chunk('IEND', Buffer.alloc(0))]);
}

const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const inCircle = (x, y, cx, cy, r) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r;

// Scene in 0..1 coordinates: blue gradient, sun peeking behind a white cloud.
function scene(u, v) {
  let col = mix([43, 120, 214], [111, 208, 255], (u + v) / 2);
  if (inCircle(u, v, 0.60, 0.40, 0.17)) col = [255, 209, 102];
  const cloud = inCircle(u, v, 0.36, 0.60, 0.13) || inCircle(u, v, 0.52, 0.52, 0.17) ||
                inCircle(u, v, 0.68, 0.61, 0.12) || (u > 0.36 && u < 0.68 && v > 0.58 && v < 0.73);
  if (cloud) col = [255, 255, 255];
  return col;
}

// rounded: true gives a rounded-square "any" icon; false is full-bleed for maskable.
function render(size, { rounded, scale }) {
  const SS = 3; // supersampling for smooth edges
  return png(size, (x, y) => {
    let r = 0, g = 0, b = 0, a = 0;
    for (let sy = 0; sy < SS; sy++) for (let sx = 0; sx < SS; sx++) {
      const u = (x + (sx + 0.5) / SS) / size, v = (y + (sy + 0.5) / SS) / size;
      if (rounded) {
        const k = 0.22, dx = Math.max(Math.abs(u - 0.5) - (0.5 - k), 0), dy = Math.max(Math.abs(v - 0.5) - (0.5 - k), 0);
        if (dx * dx + dy * dy > k * k) continue;
      }
      // scale shrinks the artwork toward the centre (keeps maskable art inside the safe zone)
      const [cr, cg, cb] = scene(0.5 + (u - 0.5) / scale, 0.5 + (v - 0.5) / scale);
      r += cr; g += cg; b += cb; a += 255;
    }
    const n = SS * SS;
    const cov = a / 255;
    return cov ? [Math.round(r / cov), Math.round(g / cov), Math.round(b / cov), Math.round(a / n)] : [0, 0, 0, 0];
  });
}

const out = path.join(__dirname, '..', 'icons');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'icon-192.png'), render(192, { rounded: true, scale: 1 }));
fs.writeFileSync(path.join(out, 'icon-512.png'), render(512, { rounded: true, scale: 1 }));
fs.writeFileSync(path.join(out, 'icon-maskable-512.png'), render(512, { rounded: false, scale: 0.8 }));
console.log('Icons written to', out);
