const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const workspace = path.resolve(__dirname, '..');
const sources = [path.join(workspace, 'Items'), path.join(workspace, 'background')];
const outThumb = path.join(workspace, 'assets', 'thumb');
const outMed = path.join(workspace, 'assets', 'medium');
const outLarge = path.join(workspace, 'assets', 'large');

for (const d of [outThumb, outMed, outLarge]) {
  fs.mkdirSync(d, { recursive: true });
}

function isImage(name) {
  return /\.(jpe?g|png|webp)$/i.test(name);
}

async function processFile(srcPath) {
  const name = path.basename(srcPath, path.extname(srcPath));
  const outThumbFile = path.join(outThumb, `${name}.webp`);
  const outMedFile = path.join(outMed, `${name}.webp`);
  const outLargeFile = path.join(outLarge, `${name}.webp`);

  try {
    // thumb: 300px wide
    if (!fs.existsSync(outThumbFile)) {
      await sharp(srcPath).resize({ width: 300 }).webp({ quality: 70 }).toFile(outThumbFile);
      console.log('created', outThumbFile);
    }
    // medium: 800px
    if (!fs.existsSync(outMedFile)) {
      await sharp(srcPath).resize({ width: 800 }).webp({ quality: 80 }).toFile(outMedFile);
      console.log('created', outMedFile);
    }
    // large: 1400px
    if (!fs.existsSync(outLargeFile)) {
      await sharp(srcPath).resize({ width: 1400 }).webp({ quality: 84 }).toFile(outLargeFile);
      console.log('created', outLargeFile);
    }
  } catch (err) {
    console.error('error processing', srcPath, err.message);
  }
}

(async function main(){
  for (const srcDir of sources) {
    if (!fs.existsSync(srcDir)) continue;
    const files = fs.readdirSync(srcDir);
    for (const f of files) {
      if (!isImage(f)) continue;
      const full = path.join(srcDir, f);
      await processFile(full);
    }
  }
  console.log('done');
})();
