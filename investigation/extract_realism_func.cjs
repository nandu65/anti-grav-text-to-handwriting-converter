const fs = require('fs');
const bundle = fs.readFileSync('d:/text to handwrit anti-grav/investigation/tool_bundle.js', 'utf8');

const idx = bundle.indexOf('Math.sin(.45*e+s)');
if (idx !== -1) {
  console.log('--- REALISM LOGIC SNIPPET ---');
  console.log(bundle.slice(Math.max(0, idx - 1500), idx + 1000));
} else {
  console.log('Not found');
}
