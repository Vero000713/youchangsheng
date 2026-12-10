const fs = require('fs');

function replaceAll(s, from, to) {
  return s.split(from).join(to);
}

// index.html
let html = fs.readFileSync('index.html', 'utf8');
html = replaceAll(html, 'assets/company/company1.png', 'assets/company/company1.webp');
html = replaceAll(html, 'assets/factory/factory1.jpg', 'assets/factory/factory1.webp');
html = replaceAll(html, 'assets/factory/factory2.png', 'assets/factory/factory2.webp');
html = replaceAll(html, 'assets/factory/factory3.png', 'assets/factory/factory3.webp');
html = html.replace(/assets\/products\/([^"]+)\.png/g, 'assets/products/$1.webp');
fs.writeFileSync('index.html', html);

// style.css
let css = fs.readFileSync('style.css', 'utf8');
css = replaceAll(css, 'assets/bg1.png', 'assets/bg1.webp');
css = replaceAll(css, 'assets/bg2.png', 'assets/bg2.webp');
fs.writeFileSync('style.css', css);

console.log('引用更新完成');
