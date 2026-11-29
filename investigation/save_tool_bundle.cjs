const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();

  // Intercept the JS chunk for text-to-handwriting-converter
  let targetJs = '';
  page.on('response', async res => {
    if (res.url().includes('text-to-handwriting-converter-') && res.url().endsWith('.js')) {
      targetJs = await res.text();
      fs.writeFileSync('d:/text to handwrit anti-grav/investigation/tool_bundle.js', targetJs);
      console.log('Saved tool_bundle.js, size:', targetJs.length);
    }
  });

  await page.goto('https://10015.io/tools/text-to-handwriting-converter', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  await browser.close();
})();
