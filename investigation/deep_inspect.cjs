const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const TARGET_URL = 'https://10015.io/tools/text-to-handwriting-converter';
const OUTPUT_DIR = path.resolve(__dirname);
const SCREENSHOTS_DIR = path.join(OUTPUT_DIR, 'screenshots');

(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });
  const page = await context.newPage();

  console.log('Navigating to target...');
  await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(2000);

  // Type some text first so buttons become active
  const textarea = await page.$('textarea#text');
  if (textarea) {
    await textarea.fill('The quick brown fox jumps over the lazy dog. 1234567890.\nThis is handwritten text on paper.');
    await page.waitForTimeout(1000);
  }

  // Helper to extract visible controls
  const extractSectionControls = async (sectionName) => {
    return await page.evaluate((name) => {
      const result = { name, elements: [] };
      // Look for active accordion or panels
      const panels = document.querySelectorAll('.section-body, .accordion-body, [class*="section"], [class*="panel"], [class*="collapse"]');
      return Array.from(document.querySelectorAll('input, select, button, .select__control, [class*="option"], [class*="slider"], [class*="color"]'))
        .filter(el => el.getBoundingClientRect().height > 0)
        .map(el => ({
          tag: el.tagName,
          id: el.id,
          class: el.className,
          type: el.type,
          value: el.value,
          text: el.innerText ? el.innerText.trim().slice(0, 100) : '',
          name: el.name,
          min: el.min,
          max: el.max,
          step: el.step
        }));
    }, sectionName);
  };

  // Inspect the preview container (how is the paper and text rendered?)
  const previewInfo = await page.evaluate(() => {
    // Find the sheet or paper container
    const paperEl = document.querySelector('[class*="paper"], [class*="sheet"], [class*="preview"], [id*="paper"], [id*="sheet"]') ||
                    document.querySelector('.output') || document.querySelector('#output');

    // Let's search all elements with id or class containing paper / preview / page
    const candidates = Array.from(document.querySelectorAll('*')).filter(el => {
      const cls = typeof el.className === 'string' ? el.className.toLowerCase() : '';
      const id = (el.id || '').toLowerCase();
      return (cls.includes('paper') || cls.includes('page') || cls.includes('sheet') || cls.includes('preview')) && el.clientWidth > 200;
    });

    return candidates.map(c => ({
      tag: c.tagName,
      id: c.id,
      className: c.className,
      rect: c.getBoundingClientRect(),
      computedStyle: {
        background: window.getComputedStyle(c).background,
        backgroundImage: window.getComputedStyle(c).backgroundImage,
        backgroundColor: window.getComputedStyle(c).backgroundColor,
        boxShadow: window.getComputedStyle(c).boxShadow,
        width: window.getComputedStyle(c).width,
        height: window.getComputedStyle(c).height,
        fontFamily: window.getComputedStyle(c).fontFamily,
        fontSize: window.getComputedStyle(c).fontSize,
        lineHeight: window.getComputedStyle(c).lineHeight,
        color: window.getComputedStyle(c).color,
        letterSpacing: window.getComputedStyle(c).letterSpacing,
        wordSpacing: window.getComputedStyle(c).wordSpacing
      },
      innerHTMLSnippet: c.innerHTML.slice(0, 500)
    }));
  });
  fs.writeFileSync(path.join(OUTPUT_DIR, 'preview_structure.json'), JSON.stringify(previewInfo, null, 2));

  // Let's click "Page layout" accordion
  console.log('Clicking Page Layout...');
  const layoutButton = await page.$('button:has-text("Page layout")');
  if (layoutButton) {
    await layoutButton.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'page-layout-open.png') });
  }

  // Let's click "Realism" accordion
  console.log('Clicking Realism...');
  const realismButton = await page.$('button:has-text("Realism")');
  if (realismButton) {
    await realismButton.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'realism-open.png') });
  }

  // Let's click "Style" accordion to see all options
  console.log('Clicking Style...');
  const styleButton = await page.$('button:has-text("Style")');
  if (styleButton) {
    await styleButton.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'style-open.png') });
  }

  // Extract all Paper types and Ink colors by clicking their dropdowns
  console.log('Extracting dropdown options...');
  const allDropdowns = await page.evaluate(() => {
    // React-select or custom selects are often used
    const selects = Array.from(document.querySelectorAll('[class*="-control"], select, [class*="select"]'));
    return selects.map(s => ({
      className: s.className,
      text: s.innerText
    }));
  });
  fs.writeFileSync(path.join(OUTPUT_DIR, 'dropdowns.json'), JSON.stringify(allDropdowns, null, 2));

  // Check the export button
  console.log('Checking Export dropdown options...');
  const exportButton = await page.$('button:has-text("Export Handwriting")');
  if (exportButton) {
    await exportButton.click();
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'export-menu-open.png') });
  }

  // Extract all form inputs and sliders now that all accordions were opened
  const allControls = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('input, select, textarea, button, [role="slider"]')).map(el => {
      const label = el.closest('label') || document.querySelector(`label[for="${el.id}"]`);
      return {
        tag: el.tagName,
        id: el.id,
        type: el.type,
        className: el.className,
        min: el.min,
        max: el.max,
        step: el.step,
        value: el.value,
        innerText: el.innerText?.trim(),
        label: label ? label.innerText.trim() : null,
        parentText: el.parentElement ? el.parentElement.innerText.trim().slice(0, 100) : ''
      };
    });
  });
  fs.writeFileSync(path.join(OUTPUT_DIR, 'all_controls.json'), JSON.stringify(allControls, null, 2));

  await browser.close();
  console.log('Deep inspection finished!');
})();
