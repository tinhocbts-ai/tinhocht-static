/* Ảnh thật cho trang sửa máy in theo quận (07/12/2026).
   Đọc data/anh-that-quan.json → lấy ảnh gốc ở kho ngoài repo → xoay, làm mờ vùng "che"
   (sticker số điện thoại của nơi khác), thu về rộng 1000px, đóng dấu "Mực In Hitech · 0934 393 550",
   xuất assets/img/p/<ten>.webp và ghi kích thước vào data/img-size-anh-that.json để thẻ <img> có width/height.
   Chạy: node tools/anh-that-quan.js */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const ROOT = path.join(__dirname, '..');
const NGUON = path.join(ROOT, '..', '_kho-cu', 'tinhocht-wp', 'export', 'anh-goc', 'sua-quan');
const RA = path.join(ROOT, 'assets', 'img', 'p');
const CFG = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'anh-that-quan.json'), 'utf8'));
const W = 1000;

function dau(w, h) {
  const chu = 'Mực In Hitech · 0934 393 550';
  const cao = 34, rong = 300;
  return Buffer.from(`<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
    <rect x="${w - rong - 14}" y="${h - cao - 14}" width="${rong}" height="${cao}" rx="6" fill="#000" fill-opacity="0.55"/>
    <text x="${w - 14 - rong / 2}" y="${h - 14 - 11}" text-anchor="middle" font-family="Arial, sans-serif"
          font-size="18" font-weight="bold" fill="#fff">${chu}</text>
  </svg>`);
}

(async () => {
  const kt = {};
  for (const a of CFG.anh) {
    const src = path.join(NGUON, a.src + '.jpg');
    let buf = await sharp(src).rotate(a.xoay || undefined).toBuffer();   // không tham số = theo EXIF
    if (a.che) {
      const lop = [];
      for (const [x, y, w, h] of a.che) {
        const mo = await sharp(buf).extract({ left: x, top: y, width: w, height: h }).blur(18).toBuffer();
        lop.push({ input: mo, left: x, top: y });
      }
      buf = await sharp(buf).composite(lop).toBuffer();
    }
    buf = await sharp(buf).resize({ width: W, withoutEnlargement: true }).toBuffer();
    const m = await sharp(buf).metadata();
    await sharp(buf).composite([{ input: dau(m.width, m.height) }]).webp({ quality: 78 })
      .toFile(path.join(RA, a.ten + '.webp'));
    kt[a.ten] = [m.width, m.height];
    console.log('  ✓', a.ten, m.width + 'x' + m.height);
  }
  fs.writeFileSync(path.join(ROOT, 'data', 'img-size-anh-that.json'), JSON.stringify(kt, null, 1) + '\n');
})();
