const fs = require('fs');
const bundle = fs.readFileSync('d:/text to handwrit anti-grav/investigation/tool_bundle.js', 'utf8');

for (const term of ['toJpeg', 'toPng', 'toBlob', 'toPixelData', 'svg', 'foreignObject']) {
  const idx = bundle.indexOf(term);
  console.log(`${term}: ${idx !== -1 ? 'found at ' + idx : 'not found'}`);
  if (idx !== -1) {
    console.log(bundle.slice(idx - 50, idx + 100));
  }
}
