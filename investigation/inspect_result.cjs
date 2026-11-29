const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const TARGET_URL = 'https://10015.io/tools/text-to-handwriting-converter';
const OUTPUT_DIR = path.resolve(__dirname);

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  await page.goto(TARGET_URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  await page.fill('textarea#text', 'First line of handwriting\nSecond line with some random variance: Hello world!');
  await page.waitForTimeout(1500);

  const resultDetails = await page.evaluate(() => {
    const result = document.querySelector('.result');
    if (!result) return { error: 'No .result found' };

    return {
      outerHTML: result.outerHTML,
      rect: result.getBoundingClientRect(),
      computedStyle: {
        width: window.getComputedStyle(result).width,
        height: window.getComputedStyle(result).height,
        fontFamily: window.getComputedStyle(result).fontFamily,
        fontSize: window.getComputedStyle(result).fontSize,
        lineHeight: window.getComputedStyle(result).lineHeight,
        color: window.getComputedStyle(result).color,
        letterSpacing: window.getComputedStyle(result).letterSpacing,
        wordSpacing: window.getComputedStyle(result).wordSpacing
      }
    };
  });

  fs.writeFileSync(path.join(OUTPUT_DIR, 'result_html.json'), JSON.stringify(resultDetails, null, 2));

  // Let's also check all the scripts downloaded by the page to see how export works (html2canvas, jspdf, etc.)
  const scriptsContent = await page.evaluate(() => {
    const scriptTags = Array.from(document.querySelectorAll('script[src]')).map(s => s.src);
    const windowKeys = Object.keys(window).filter(k =>
      k.toLowerCase().includes('pdf') ||
      k.toLowerCase().includes('canvas') ||
      k.toLowerCase().includes('handwriting') ||
      k.toLowerCase().includes('jspdf')
    );
    return { scriptTags, windowKeys };
  });

  fs.writeFileSync(path.join(OUTPUT_DIR, 'scripts_summary.json'), JSON.stringify(scriptsContent, null, 2));

  await browser.close();
  console.log('Result extracted!');
})();
