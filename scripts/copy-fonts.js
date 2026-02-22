/**
 * Copy font files to Android assets. Use this instead of react-native-asset on Windows
 * where npx react-native-asset can fail with ERR_UNSUPPORTED_ESM_URL_SCHEME.
 *
 * Run: node scripts/copy-fonts.js
 */
const fs = require('fs');
const path = require('path');

const projectRoot = path.resolve(__dirname, '..');
const sourceDir = path.join(projectRoot, 'src', 'assets', 'fonts');
const targetDir = path.join(projectRoot, 'android', 'app', 'src', 'main', 'assets', 'fonts');

function ensureDir(dir) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function copyFontsRecursive(dir) {
  if (!fs.existsSync(dir)) {
    console.warn('Fonts source folder not found:', dir);
    return 0;
  }
  let count = 0;
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) {
      count += copyFontsRecursive(full);
    } else if (e.isFile() && /\.(ttf|otf)$/i.test(e.name)) {
      ensureDir(targetDir);
      const dest = path.join(targetDir, e.name);
      fs.copyFileSync(full, dest);
      console.log('Copied:', e.name);
      count++;
    }
  }
  return count;
}

ensureDir(targetDir);
const n = copyFontsRecursive(sourceDir);
console.log(n ? `Done. ${n} font file(s) copied to Android assets.` : 'No .ttf/.otf files found in src/assets/fonts');
