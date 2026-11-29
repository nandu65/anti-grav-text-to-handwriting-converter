const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const TARGET_URL = 'https://10015.io/tools/text-to-handwriting-converter';

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage();
  await page.goto(TARGET_URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const cssRules = await page.evaluate(() => {
    const rules = [];
    for (const sheet of document.styleSheets) {
      try {
        for (const rule of sheet.cssRules) {
          if (rule.selectorText && (
            rule.selectorText.includes('.hw') ||
            rule.selectorText.includes('.hl') ||
            rule.selectorText.includes('.result') ||
            rule.selectorText.includes('.text-wrapper') ||
            rule.selectorText.includes('.sheet') ||
            rule.selectorText.includes('.paper')
          )) {
            rules.push({ selector: rule.selectorText, cssText: rule.cssText });
          }
        }
      } catch (e) {}
    }
    return rules;
  });

  fs.writeFileSync('d:/text to handwrit anti-grav/investigation/hw_css_rules.json', JSON.stringify(cssRules, null, 2));
  console.log(`Found ${cssRules.length} matching css rules`);
  await browser.close();
})();
