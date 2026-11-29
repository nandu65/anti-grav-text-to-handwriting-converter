const fs = require('fs');
const bundle = fs.readFileSync('d:/text to handwrit anti-grav/investigation/tool_bundle.js', 'utf8');

const idx = bundle.indexOf('on={element');
if (idx !== -1) {
  console.log(bundle.slice(Math.max(0, idx - 400), idx + 200));
} else {
  const m = bundle.match(/var\s+on\s*=\s*function/);
  if (m) {
    const i = bundle.indexOf(m[0]);
    console.log(bundle.slice(i, i + 500));
  } else {
    // search for htmlToImage or domToImage or canvas
    const m2 = bundle.match(/function\s+on\(/);
    console.log(m2 ? m2[0] : 'search on definition');
  }
}
