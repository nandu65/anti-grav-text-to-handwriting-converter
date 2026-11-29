const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const TARGET_URL = 'https://10015.io/tools/text-to-handwriting-converter';
const OUTPUT_DIR = path.resolve(__dirname);
const SCREENSHOTS_DIR = path.join(OUTPUT_DIR, 'screenshots');
const ASSETS_DIR = path.join(OUTPUT_DIR, 'assets');

(async () => {
  console.log(`Starting investigation of ${TARGET_URL}...`);
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36'
  });

  const networkLog = [];
  const fonts = [];
  const scripts = [];
  const stylesheets = [];

  const page = await context.newPage();

  page.on('request', req => {
    const r = {
      url: req.url(),
      method: req.method(),
      resourceType: req.resourceType(),
      headers: req.headers(),
      postData: req.postData()
    };
    networkLog.push(r);
    if (r.resourceType === 'font') fonts.push(r.url);
    if (r.resourceType === 'script') scripts.push(r.url);
    if (r.resourceType === 'stylesheet') stylesheets.push(r.url);
  });

  page.on('console', msg => {
    console.log(`[Browser Console ${msg.type()}]: ${msg.text()}`);
  });

  console.log('Navigating to target URL...');
  try {
    await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 45000 });
  } catch (e) {
    console.log('Navigation warning:', e.message);
  }

  // Dismiss cookie/consent banners if any
  try {
    const consentButtons = await page.$$('button:has-text("Accept"), button:has-text("Consent"), button:has-text("Agree"), button:has-text("Got it")');
    for (const btn of consentButtons) {
      if (await btn.isVisible()) {
        await btn.click();
        await page.waitForTimeout(1000);
      }
    }
  } catch (e) {}

  await page.waitForTimeout(3000);

  // Take Desktop Screenshot
  console.log('Capturing desktop screenshots...');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'desktop-full.png'), fullPage: true });

  // Tablet Viewport
  console.log('Capturing tablet screenshots...');
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'tablet-full.png'), fullPage: true });

  // Mobile Viewport
  console.log('Capturing mobile screenshots...');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'mobile-full.png'), fullPage: true });

  // Reset to desktop for in-depth inspection
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(1000);

  console.log('Extracting tool structure, controls, and DOM...');
  const inspectionData = await page.evaluate(() => {
    // Locate the main tool container
    const toolEl = document.querySelector('main') || document.querySelector('#__next') || document.body;

    // Collect all inputs, selects, buttons, textareas, sliders
    const controls = [];
    document.querySelectorAll('input, select, textarea, button').forEach(el => {
      const rect = el.getBoundingClientRect();
      controls.push({
        tag: el.tagName.toLowerCase(),
        type: el.getAttribute('type'),
        id: el.id,
        name: el.name,
        className: el.className,
        placeholder: el.placeholder,
        value: el.value,
        text: el.innerText ? el.innerText.trim() : '',
        ariaLabel: el.getAttribute('aria-label'),
        options: el.tagName.toLowerCase() === 'select' ? Array.from(el.options).map(o => ({ value: o.value, text: o.text, selected: o.selected })) : null,
        min: el.min,
        max: el.max,
        step: el.step,
        visible: rect.width > 0 && rect.height > 0
      });
    });

    // Collect all dropdowns, labels, and option groups
    const labels = Array.from(document.querySelectorAll('label')).map(l => ({
      for: l.htmlFor,
      text: l.innerText.trim()
    }));

    // Find canvas elements
    const canvases = Array.from(document.querySelectorAll('canvas')).map(c => ({
      id: c.id,
      className: c.className,
      width: c.width,
      height: c.height,
      styleWidth: c.style.width,
      styleHeight: c.style.height
    }));

    // Detect fonts referenced in computed styles
    const fontFaces = [];
    if (document.fonts) {
      document.fonts.forEach(f => {
        fontFaces.push({
          family: f.family,
          status: f.status,
          weight: f.weight,
          style: f.style
        });
      });
    }

    // Extract title, description, headings
    const h1 = document.querySelector('h1')?.innerText?.trim();
    const metaDesc = document.querySelector('meta[name="description"]')?.content;
    const allH2 = Array.from(document.querySelectorAll('h2')).map(h => h.innerText.trim());
    const allH3 = Array.from(document.querySelectorAll('h3')).map(h => h.innerText.trim());

    return {
      title: document.title,
      h1,
      metaDesc,
      allH2,
      allH3,
      canvases,
      fontFaces,
      labels,
      controls: controls.filter(c => c.visible)
    };
  });

  fs.writeFileSync(path.join(OUTPUT_DIR, 'dom_inspection.json'), JSON.stringify(inspectionData, null, 2));
  fs.writeFileSync(path.join(OUTPUT_DIR, 'network_requests.json'), JSON.stringify(networkLog, null, 2));

  console.log('Inspection data saved successfully.');

  // Test interactive behavior: type into the text input, observe changes
  console.log('Testing interactive controls...');
  const textareas = await page.$$('textarea');
  console.log(`Found ${textareas.length} textareas`);
  if (textareas.length > 0) {
    await textareas[0].fill('Hello world! Clean-room implementation test of handwritten text generation.');
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'desktop-text-filled.png'), fullPage: false });
  }

  // Check for download buttons
  const buttons = await page.$$('button');
  const buttonTexts = [];
  for (const b of buttons) {
    const txt = (await b.innerText()).trim();
    if (txt) buttonTexts.push(txt);
  }
  console.log('Interactive buttons found:', buttonTexts);

  await browser.close();
  console.log('Investigation script completed successfully.');
})();
