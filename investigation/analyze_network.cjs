const fs = require('fs');
const reqs = JSON.parse(fs.readFileSync('d:/text to handwrit anti-grav/investigation/network_requests.json', 'utf8'));

console.log('Total network requests:', reqs.length);
const methods = {};
const apiCalls = [];

for (const r of reqs) {
  methods[r.method] = (methods[r.method] || 0) + 1;
  if (r.url.includes('/api/') || r.method === 'POST') {
    apiCalls.push({ url: r.url, method: r.method, postData: r.postData });
  }
}

console.log('Methods:', methods);
console.log('API / POST calls:', apiCalls);
