const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

const jobs = [
  ['assets/bg1.png', 'assets/bg1.webp', 1600, 80],
  ['assets/bg2.png', 'assets/bg2.webp', 1600, 80],
  ['assets/company/company1.png', 'assets/company/company1.webp', 1200, 82],
  ['assets/factory/factory1.jpg', 'assets/factory/factory1.webp', 1200, 82],
  ['assets/factory/factory2.png', 'assets/factory/factory2.webp', 1000, 82],
  ['assets/factory/factory3.png', 'assets/factory/factory3.webp', 1000, 82],
];

const productsDir = 'assets/products';
for (const name of fs.readdirSync(productsDir)) {
  if (/\.png$/i.test(name)) {
    jobs.push([
      path.join(productsDir, name),
      path.join(productsDir, name.replace(/\.png$/i, '.webp')),
      800,
      82,
    ]);
  }
}

let totalBefore = 0;
let totalAfter = 0;

(async () => {
  for (const [src, dst, width, quality] of jobs) {
    const before = fs.statSync(src).size;
    const meta = await sharp(src).metadata();
    let pipeline = sharp(src);
    if (meta.width > width) pipeline = pipeline.resize({ width });
    await pipeline.webp({ quality }).toFile(dst);
    const after = fs.statSync(dst).size;
    totalBefore += before;
    totalAfter += after;
    const pct = ((1 - after / before) * 100).toFixed(0);
    console.log(`${src}  ${(before / 1048576).toFixed(2)}MB -> ${(after / 1048576).toFixed(2)}MB  (-${pct}%)`);
  }
  console.log(`\n总计: ${(totalBefore / 1048576).toFixed(2)}MB -> ${(totalAfter / 1048576).toFixed(2)}MB  (-${((1 - totalAfter / totalBefore) * 100).toFixed(0)}%)`);
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
