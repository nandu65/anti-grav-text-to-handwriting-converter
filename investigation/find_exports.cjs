const fs = require('fs');
const bundle = fs.readFileSync('d:/text to handwrit anti-grav/investigation/tool_bundle.js', 'utf8');

// Find Xt = or function Xt
for (const fn of ['Xt=', 'er=', 'rr=', 'tr=']) {
  const idx = bundle.indexOf(fn);
  if (idx !== -1) {
    console.log(`--- ${fn} ---`);
    console.log(bundle.slice(Math.max(0, idx - 100), idx + 600));
  }
}
