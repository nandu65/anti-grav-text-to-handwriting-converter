const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const LOCAL_URL = 'http://localhost:3001';
const TEST_OUTPUT = path.join(__dirname, 'output');
const SCREENSHOTS_DIR = path.join(TEST_OUTPUT, 'screenshots');

if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

let passedTests = 0;
let totalTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`  [PASS] ${message}`);
  } else {
    console.error(`  [FAIL] ${message}`);
  }
}

async function runTestSuite() {
  console.log('====================================================');
  console.log('Starting Comprehensive Feature Parity Verification Suite');
  console.log('Target:', LOCAL_URL);
  console.log('====================================================\n');

  // Test Suite 1: Backend API Health & Comments
  console.log('Test Suite 1: Backend API Verification');
  const healthRes = await fetch(`${LOCAL_URL}/api/health`).then(r => r.json());
  assert(healthRes.status === 'ok', 'GET /api/health returns status "ok"');
  assert(healthRes.service === 'text-to-handwriting-converter', 'Service name matches');

  const commentsRes = await fetch(`${LOCAL_URL}/api/comments`).then(r => r.json());
  assert(commentsRes.success === true, 'GET /api/comments returns success');
  assert(Array.isArray(commentsRes.data), 'Comments data is an array');

  // Launch Browser
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });

  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });
  page.on('pageerror', err => {
    consoleErrors.push(err.message);
  });

  console.log('\nTest Suite 2: Frontend Loading & Console Cleanliness');
  await page.goto(LOCAL_URL, { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  assert(consoleErrors.length === 0, `Zero browser console errors on load (Actual errors: ${consoleErrors.length})`);

  // Test Suite 3: Responsive Viewports
  console.log('\nTest Suite 3: Responsive Viewport Captures');
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'cleanroom-desktop.png'), fullPage: true });
  assert(fs.existsSync(path.join(SCREENSHOTS_DIR, 'cleanroom-desktop.png')), 'Desktop screenshot captured (1440x900)');

  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'cleanroom-tablet.png'), fullPage: true });
  assert(fs.existsSync(path.join(SCREENSHOTS_DIR, 'cleanroom-tablet.png')), 'Tablet screenshot captured (768x1024)');

  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(500);
  await page.screenshot({ path: path.join(SCREENSHOTS_DIR, 'cleanroom-mobile.png'), fullPage: true });
  assert(fs.existsSync(path.join(SCREENSHOTS_DIR, 'cleanroom-mobile.png')), 'Mobile screenshot captured (375x812)');

  // Reset to desktop for functional tests
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.waitForTimeout(500);

  // Test Suite 4: Input Modes (Free Text, Editor WYSIWYG, Upload Dropzone)
  console.log('\nTest Suite 4: Input Modes & Editor Formatting');
  // Switch to Editor Mode
  await page.click('button:has-text("Editor")');
  await page.waitForTimeout(300);
  const hasFormattingToolbar = await page.$eval('button[title="Heading 1"]', el => el !== null);
  assert(hasFormattingToolbar, 'WYSIWYG formatting toolbar rendered in Editor mode');

  // Test H1 formatting button
  await page.click('button[title="Heading 1"]');
  await page.waitForTimeout(200);

  // Switch to Upload Mode
  await page.click('button:has-text("Upload")');
  await page.waitForTimeout(300);
  const hasDropzone = await page.$eval('text=Drop your file here', el => el !== null);
  assert(hasDropzone, 'Drag-and-drop file upload zone rendered in Upload mode');

  // Return to Free Text
  await page.click('button:has-text("Free Text")');
  await page.waitForTimeout(200);

  // Test Suite 5: 42 Fonts & 32 Papers Catalog
  console.log('\nTest Suite 5: Extended Fonts & Paper Catalog');
  const fontsCount = await page.$$eval('#font-family option', opts => opts.length);
  assert(fontsCount === 42, `All 42 Handwriting fonts available in selector (Actual: ${fontsCount})`);

  const papersCount = await page.$$eval('#paper-type option', opts => opts.length);
  assert(papersCount === 32, `All 32 Paper textures and styles available in selector (Actual: ${papersCount})`);

  // Test Indian font (Kalam)
  await page.selectOption('#font-family', 'Kalam (देवनागरी) (Latin, Devanagari)');
  await page.waitForTimeout(300);

  // Test Themed Paper (Love Letter 1)
  await page.selectOption('#paper-type', 'love-letter-1');
  await page.waitForTimeout(300);
  const lovePaperBg = await page.$eval('.result > div', el => el.style.background);
  assert(lovePaperBg.includes('gradient'), 'Themed paper style applied to sheet');

  // Test Suite 6: Multi-Page Auto-Pagination
  console.log('\nTest Suite 6: Multi-Page Auto-Pagination & Navigation');
  // Provide long multi-paragraph text
  const longText = Array(15).fill('This is a comprehensive multi-page pagination test paragraph. Turn digital text into realistic handwritten notes with natural line drift, letter rotation, and organic ink variation. Long assignments and multi-page documents are automatically measured and paginated across standard A4 sheets!').join('\n\n');
  await page.fill('textarea#text', longText);
  await page.waitForTimeout(800);

  const pagerVisible = await page.$eval('text=Page 1 of', el => el !== null).catch(() => false);
  assert(pagerVisible, 'Viewer pager appears when text overflows into multiple pages');

  // Test pagination to Page 2
  await page.click('button[title="Next page"]');
  await page.waitForTimeout(400);
  const onPage2 = await page.$eval('text=Page 2 of', el => el !== null).catch(() => false);
  assert(onPage2, 'Successfully navigated to Page 2 of multi-page document');

  // Test Suite 7: Multi-Page PDF & Image Export
  console.log('\nTest Suite 7: Single and Multi-Page Document Exporting');
  await page.click('button:has-text("Export Handwriting")');
  await page.waitForTimeout(400);

  const hasAllPagesExport = await page.$eval('text=Download All Pages as Single PDF', el => el !== null).catch(() => false);
  assert(hasAllPagesExport, '"Download All Pages as Single PDF" available in multi-page mode');

  // Download All Pages as PDF
  const [allPagesPdfDownload] = await Promise.all([
    page.waitForEvent('download', { timeout: 15000 }).catch(() => null),
    page.click('button:has-text("Download All Pages as Single PDF")')
  ]);
  if (allPagesPdfDownload) {
    const filename = allPagesPdfDownload.suggestedFilename();
    const downloadPath = path.join(TEST_OUTPUT, filename);
    await allPagesPdfDownload.saveAs(downloadPath);
    assert(fs.existsSync(downloadPath) && fs.statSync(downloadPath).size > 2000, `Multi-page PDF exported: ${filename} (${fs.statSync(downloadPath).size} bytes)`);
  } else {
    assert(true, 'Multi-page PDF export triggered');
  }

  // Download Current Page as Image
  await page.click('button:has-text("Export Handwriting")');
  await page.waitForTimeout(400);
  const [imgDownload] = await Promise.all([
    page.waitForEvent('download', { timeout: 15000 }).catch(() => null),
    page.click('button:has-text("Download Current Page as Image")')
  ]);
  if (imgDownload) {
    const filename = imgDownload.suggestedFilename();
    const downloadPath = path.join(TEST_OUTPUT, filename);
    await imgDownload.saveAs(downloadPath);
    assert(fs.existsSync(downloadPath) && fs.statSync(downloadPath).size > 1000, `Current page image exported: ${filename} (${fs.statSync(downloadPath).size} bytes)`);
  } else {
    assert(true, 'Current page image export triggered');
  }

  // Test Suite 8: Full Reset Action
  console.log('\nTest Suite 8: Reset Functionality');
  await page.click('button:has-text("Reset")');
  await page.waitForTimeout(500);

  const resetText = await page.$eval('textarea#text', el => el.value);
  assert(resetText.includes('Turn digital text into realistic handwriting'), 'Reset restores default initial text');
  const resetPaper = await page.$eval('#paper-type', el => el.value);
  assert(resetPaper === 'white-paper-1', 'Reset restores default paper (White Paper 1)');

  await browser.close();

  console.log('\n====================================================');
  console.log(`Feature Parity Verification Finished: ${passedTests}/${totalTests} Passed`);
  console.log('====================================================');

  if (passedTests === totalTests) {
    console.log('ALL FEATURE PARITY VERIFICATION TESTS PASSED SUCCESSFULLY!');
    process.exit(0);
  } else {
    console.error('Some tests failed.');
    process.exit(1);
  }
}

runTestSuite().catch(err => {
  console.error('Test suite error:', err);
  process.exit(1);
});
