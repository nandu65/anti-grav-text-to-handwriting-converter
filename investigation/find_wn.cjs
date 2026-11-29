const fs = require('fs');
const bundle = fs.readFileSync('d:/text to handwrit anti-grav/investigation/tool_bundle.js', 'utf8');

const idx = bundle.indexOf('wn=');
if (idx !== -1) {
  console.log(bundle.slice(idx, idx + 200));
} else {
  // search for "natural" or "subtle"
  const m = bundle.match(/wn\s*=\s*\{[^}]+\}/);
  console.log(m ? m[0] : 'not found');
}
