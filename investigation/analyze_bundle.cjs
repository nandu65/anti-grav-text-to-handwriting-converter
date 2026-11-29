const fs = require('fs');

const bundle = fs.readFileSync('d:/text to handwrit anti-grav/investigation/tool_bundle.js', 'utf8');

function findKeywords(keywords) {
  const results = {};
  for (const kw of keywords) {
    const regex = new RegExp(`.{0,100}${kw}.{0,250}`, 'gi');
    const matches = [];
    let m;
    while ((m = regex.exec(bundle)) !== null && matches.length < 5) {
      matches.push(m[0]);
    }
    results[kw] = matches;
  }
  return results;
}

const analysis = findKeywords([
  'Download Image',
  'Download PDF',
  'Make It Look Scanned',
  '--gap',
  '--ink',
  '--lt',
  '--scale',
  'jspdf',
  'html2canvas',
  'toDataURL',
  'createObjectURL',
  'html-to-image',
  'dom-to-image',
  'scanner',
  'realism',
  'margin',
  'paper-lines',
  'draw it once'
]);

fs.writeFileSync('d:/text to handwrit anti-grav/investigation/bundle_analysis.json', JSON.stringify(analysis, null, 2));
console.log('Bundle analysis written');
