const fs = require('fs');
const bundle = fs.readFileSync('d:/text to handwrit anti-grav/investigation/tool_bundle.js', 'utf8');

const regex = /([a-zA-Z0-9_$]+)\s*=\s*function\([^)]*\)\s*\{[^}]*element:\s*[a-zA-Z0-9_$]+/;
// Or search where {element: xn.current is called
const idx = bundle.indexOf('{element:');
if (idx !== -1) {
  console.log('Call found at:', idx);
  console.log(bundle.slice(Math.max(0, idx - 50), idx + 80));
  // check what function is before this
  const before = bundle.slice(Math.max(0, idx - 30), idx);
  const match = before.match(/([a-zA-Z0-9_$]+)\s*\($/);
  if (match) {
    const fnName = match[1];
    console.log('Function name is:', fnName);
    const defIdx = bundle.indexOf(fnName + '=');
    if (defIdx !== -1) {
      console.log('Definition at:', defIdx);
      console.log(bundle.slice(defIdx, defIdx + 600));
    }
  }
}
