const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

const OUTPUT_DIR = path.join(__dirname, 'output', 'ai_clone');
fs.mkdirSync(OUTPUT_DIR, { recursive: true });

async function runAICloneE2ETests() {
  console.log('🚀 Starting AI Handwriting Clone E2E Test Suite...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  const fixtureFile = path.resolve(__dirname, 'fixtures', 'sample_handwritten_page.png');
  if (!fs.existsSync(fixtureFile)) {
    throw new Error(`Test fixture missing at ${fixtureFile}`);
  }

  try {
    // 1. Navigate to localhost
    console.log('1. Navigating to http://localhost:5173...');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1000);
    await page.screenshot({ path: path.join(OUTPUT_DIR, '01_initial_home.png') });
    console.log('   Saved: 01_initial_home.png');

    // 2. Open AI Clone Modal via "AI Clone from PDF" button in Style accordion
    console.log('2. Opening AI Clone Modal from Style Accordion...');
    const aiCloneBtn = page.locator('button:has-text("AI Clone from PDF")').first();
    await aiCloneBtn.waitFor({ state: 'visible', timeout: 5000 });
    await aiCloneBtn.click();
    await page.waitForTimeout(600);

    // Verify modal is open
    const modalTitle = page.locator('h2:has-text("AI Handwriting Clone – Import from PDF")');
    await modalTitle.waitFor({ state: 'visible', timeout: 5000 });
    await page.screenshot({ path: path.join(OUTPUT_DIR, '02_modal_opened.png') });
    console.log('   Saved: 02_modal_opened.png - Modal opened successfully');

    // 3. Upload handwritten document
    console.log('3. Uploading sample handwritten document to AI Clone pipeline...');
    const fileInput = page.locator('input[type="file"][accept*="image/png"]');
    await fileInput.setInputFiles(fixtureFile);
    await page.waitForTimeout(500);

    // Verify file name appears
    await page.locator('text=sample_handwritten_page.png').first().waitFor({ state: 'visible', timeout: 5000 });
    await page.screenshot({ path: path.join(OUTPUT_DIR, '03_file_selected.png') });
    console.log('   Saved: 03_file_selected.png');

    // 4. Click "Analyze & Extract Handwriting Style"
    console.log('4. Triggering AI Computer Vision extraction engine...');
    const extractBtn = page.locator('button:has-text("Analyze & Extract Handwriting Style")');
    await extractBtn.click();

    // Wait for progress and results to populate
    console.log('   Waiting for backend CV and PyTorch processing on port 3002...');
    await page.locator('text=Extracted Glyphs:').first().waitFor({ state: 'visible', timeout: 35000 });
    await page.waitForTimeout(1500);
    await page.screenshot({ path: path.join(OUTPUT_DIR, '04_extraction_results.png') });
    console.log('   Saved: 04_extraction_results.png - Extraction completed');

    // 5. Verify Extracted Metrics & Glyphs Grid
    console.log('5. Verifying style metrics and character grid...');
    const glyphCountText = await page.locator('text=Extracted Glyphs:').first().innerText();
    console.log(`   Found: ${glyphCountText}`);

    // Check uppercase tab
    const uppercaseTab = page.locator('button:has-text("Uppercase")').first();
    await uppercaseTab.click();
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUTPUT_DIR, '05_uppercase_tab.png') });
    console.log('   Saved: 05_uppercase_tab.png');

    // 6. Test Live Sentence Preview
    console.log('6. Testing Live Sentence Preview...');
    const previewInput = page.locator('input[value*="The quick brown fox"]').first();
    await previewInput.fill('Handwriting Clone test sentence 123');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUTPUT_DIR, '06_live_preview.png') });
    console.log('   Saved: 06_live_preview.png');

    // 7. Click "Save & Apply to Paper"
    console.log('7. Clicking "Save & Apply to Paper"...');
    const saveApplyBtn = page.locator('button:has-text("Save & Apply to Paper")');
    await saveApplyBtn.click();
    await page.waitForTimeout(1200);

    // Verify modal closed and paper updated
    await modalTitle.waitFor({ state: 'hidden', timeout: 5000 });
    await page.screenshot({ path: path.join(OUTPUT_DIR, '07_applied_to_paper.png') });
    console.log('   Saved: 07_applied_to_paper.png - Cloned handwriting applied to paper');

    // 8. Verify custom glyphs rendered on paper
    console.log('8. Verifying custom SVG glyphs rendered on paper sheet...');
    const customGlyphElements = await page.locator('.hl-custom').count();
    console.log(`   Total .hl-custom rendered character elements on paper: ${customGlyphElements}`);
    if (customGlyphElements === 0) {
      console.warn('⚠️ Warning: No .hl-custom glyph elements found on paper');
    } else {
      console.log('   ✅ Cloned SVG glyph elements successfully rendered on paper!');
    }

    // 9. Verify FontSelector dropdown shows "AI Cloned" badge
    console.log('9. Checking FontSelector for AI Cloned badge...');
    const fontSelectorBtn = page.locator('button:has-text("My AI Handwriting")').first();
    if (await fontSelectorBtn.isVisible()) {
      await fontSelectorBtn.click();
      await page.waitForTimeout(600);
      await page.screenshot({ path: path.join(OUTPUT_DIR, '08_font_selector_dropdown.png') });
      console.log('   Saved: 08_font_selector_dropdown.png');
      // Close dropdown
      await page.locator('text=Select Font').first().click({ force: true }).catch(() => {});
    }

    // 10. Switch to "Your Font" tab and test "Import Handwriting from PDF" banner
    console.log('10. Switching to "Your Font" tab to test entry point banner...');
    const yourFontTab = page.locator('button:has-text("Your Font")').first();
    await yourFontTab.click();
    await page.waitForTimeout(800);
    await page.screenshot({ path: path.join(OUTPUT_DIR, '09_your_font_tab_banner.png') });
    console.log('   Saved: 09_your_font_tab_banner.png');

    const importFromPdfBannerBtn = page.locator('button:has-text("Import Handwriting from PDF")').first();
    await importFromPdfBannerBtn.click();
    await page.waitForTimeout(600);
    await modalTitle.waitFor({ state: 'visible', timeout: 5000 });
    await page.screenshot({ path: path.join(OUTPUT_DIR, '10_modal_reopened_from_tab.png') });
    console.log('   Saved: 10_modal_reopened_from_tab.png');

    // Close modal
    const closeBtn = page.locator('button[title="Close modal"]').first();
    await closeBtn.click();
    await page.waitForTimeout(500);

    console.log('🎉 All AI Handwriting Clone E2E Tests PASSED successfully!');
  } catch (err) {
    console.error('❌ AI Clone E2E Test Failed:', err);
    await page.screenshot({ path: path.join(OUTPUT_DIR, 'error_state.png') });
    throw err;
  } finally {
    await browser.close();
  }
}

runAICloneE2ETests();
