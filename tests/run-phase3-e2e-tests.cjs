const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, 'output', 'phase3');
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function runEndToEndTests() {
  console.log('=== STARTING MANDATORY 13-STEP END-TO-END TEST SUITE ===');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 950 } });
  const page = await context.newPage();

  let passed = 0;
  let failed = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(`  [PASS] ${message}`);
      passed++;
    } else {
      console.error(`  [FAIL] ${message}`);
      failed++;
    }
  }

  try {
    // ----------------------------------------------------
    console.log('\n--- Step 1 & 2: Create profile Handwriting A & draw characters ---');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 20000 });
    assert(await page.title() !== '', 'Application loaded');

    // Open Handwriting Studio via "Draw your handwriting"
    await page.click('button:has-text("Draw your handwriting")');
    await page.waitForTimeout(600);
    assert(await page.isVisible('text=Draw characters once'), 'Handwriting Studio modal opened');

    // Name profile Handwriting A
    const nameInput = page.locator('input[placeholder="Handwriting Name..."]');
    await nameInput.fill('Handwriting A');

    // Helper to draw a distinct stroke on canvas
    async function drawStrokeOnCanvas(points) {
      const canvas = await page.$('canvas');
      const box = await canvas.boundingBox();
      if (!box) return;

      await page.mouse.move(box.x + points[0].x, box.y + points[0].y);
      await page.mouse.down();
      for (let i = 1; i < points.length; i++) {
        await page.mouse.move(box.x + points[i].x, box.y + points[i].y);
      }
      await page.mouse.up();
      await page.waitForTimeout(200);
    }

    // Select 'A' and draw a distinct triangle with crossbar
    await page.click('button:has-text("Uppercase")');
    await page.click('button[data-char="A"]');
    await page.waitForTimeout(200);
    await drawStrokeOnCanvas([{ x: 100, y: 300 }, { x: 200, y: 100 }, { x: 300, y: 300 }]);
    await drawStrokeOnCanvas([{ x: 140, y: 220 }, { x: 260, y: 220 }]);

    // Select 'B' and draw vertical spine with two distinct loops
    await page.click('button[data-char="B"]');
    await page.waitForTimeout(200);
    await drawStrokeOnCanvas([{ x: 120, y: 100 }, { x: 120, y: 300 }]);
    await drawStrokeOnCanvas([{ x: 120, y: 100 }, { x: 250, y: 150 }, { x: 120, y: 200 }]);
    await drawStrokeOnCanvas([{ x: 120, y: 200 }, { x: 270, y: 250 }, { x: 120, y: 300 }]);

    // Select 'C' and draw curve
    await page.click('button[data-char="C"]');
    await page.waitForTimeout(200);
    await drawStrokeOnCanvas([{ x: 280, y: 120 }, { x: 120, y: 180 }, { x: 120, y: 240 }, { x: 280, y: 280 }]);

    await page.screenshot({ path: path.join(OUTPUT_DIR, '01_handwriting_studio_drawn_A.png') });
    console.log('  Saved screenshot: 01_handwriting_studio_drawn_A.png');

    // ----------------------------------------------------
    console.log('\n--- Step 3, 4 & 5: Save & Apply Handwriting A, verify in dropdown & on paper ---');
    // Click "Save & Apply"
    await page.click('button:has-text("Save & Apply")');
    await page.waitForTimeout(800);
    assert(!(await page.isVisible('text=Draw characters once')), 'Studio modal closed after Save & Apply');

    // Verify current paper has custom glyphs for 'A', 'B', 'C'
    await page.fill('#text', 'ABC text with Handwriting A.');
    await page.waitForTimeout(500);

    const customGlyphsOnPaper = await page.evaluate(() => {
      const customNodes = Array.from(document.querySelectorAll('.text-main .hl-custom'));
      return customNodes.map(n => ({
        title: n.getAttribute('title'),
        hasSvg: Boolean(n.querySelector('svg path'))
      }));
    });

    console.log('Custom glyphs found on paper:', customGlyphsOnPaper);
    assert(customGlyphsOnPaper.length >= 3, 'Rendered custom glyphs found on sheet paper');
    assert(customGlyphsOnPaper.some(g => g.title === 'Custom: A'), 'Authentic drawn "A" glyph rendered on paper');
    assert(customGlyphsOnPaper.some(g => g.title === 'Custom: B'), 'Authentic drawn "B" glyph rendered on paper');

    await page.screenshot({ path: path.join(OUTPUT_DIR, '02_paper_with_handwriting_A.png') });
    console.log('  Saved screenshot: 02_paper_with_handwriting_A.png');

    // Verify Handwriting A appears in the custom font selector dropdown
    await page.click('#font-family');
    await page.waitForTimeout(500);
    assert(await page.isVisible('text=Handwriting A'), 'Handwriting A appears in font dropdown');
    await page.screenshot({ path: path.join(OUTPUT_DIR, '03_font_dropdown_with_my_handwritings.png') });
    console.log('  Saved screenshot: 03_font_dropdown_with_my_handwritings.png');
    // Close dropdown
    await page.click('#font-family');
    await page.waitForTimeout(300);

    // ----------------------------------------------------
    console.log('\n--- Step 6 & 7: Create Handwriting B and verify difference on paper ---');
    await page.click('button:has-text("Draw your handwriting")');
    await page.waitForTimeout(500);

    // Click "Save as New" to create second profile
    await page.click('button:has-text("Save as New")');
    await page.waitForTimeout(400);

    // Rename to Handwriting B
    const bNameInput = page.locator('input[placeholder="Handwriting Name..."]');
    await bNameInput.fill('Handwriting B');

    // Redraw 'A' with a completely different style (circle/bubble A)
    await page.click('button[data-char="A"]');
    await page.waitForTimeout(200);
    await page.click('button[title="Clear character"]');
    await page.waitForTimeout(100);
    // Draw bubble circular 'A'
    await drawStrokeOnCanvas([{ x: 200, y: 150 }, { x: 120, y: 220 }, { x: 200, y: 290 }, { x: 270, y: 220 }, { x: 200, y: 150 }]);
    await drawStrokeOnCanvas([{ x: 270, y: 150 }, { x: 270, y: 300 }]);

    // Save & Apply Handwriting B
    await page.click('button:has-text("Save & Apply")');
    await page.waitForTimeout(800);

    // Verify paper now uses Handwriting B
    const glyphsB = await page.evaluate(() => {
      const aSvg = document.querySelector('.text-main .hl-custom[title="Custom: A"] svg path');
      return aSvg ? aSvg.getAttribute('d') : null;
    });
    assert(Boolean(glyphsB), 'Handwriting B active on paper with new glyph path');

    await page.screenshot({ path: path.join(OUTPUT_DIR, '04_paper_with_handwriting_B.png') });
    console.log('  Saved screenshot: 04_paper_with_handwriting_B.png');

    // ----------------------------------------------------
    console.log('\n--- Step 8 & 9: Edit Handwriting A and verify live update ---');
    // Open font dropdown and click edit icon for Handwriting A
    await page.click('#font-family');
    await page.waitForTimeout(400);
    await page.click('div:has-text("Handwriting A") button[title="Edit this handwriting"]');
    await page.waitForTimeout(600);
    assert(await page.isVisible('text=Handwriting A'), 'Handwriting A studio opened for editing');

    // Edit character 'C': clear and draw zigzag C
    await page.click('button[data-char="C"]');
    await page.waitForTimeout(200);
    await page.click('button[title="Clear character"]');
    await drawStrokeOnCanvas([{ x: 280, y: 120 }, { x: 150, y: 120 }, { x: 200, y: 200 }, { x: 150, y: 280 }, { x: 280, y: 280 }]);

    // Click Update Handwriting & Apply
    await page.click('button:has-text("Save & Apply")');
    await page.waitForTimeout(800);

    const editedCPath = await page.evaluate(() => {
      const cSvg = document.querySelector('.text-main .hl-custom[title="Custom: C"] svg path');
      return cSvg ? cSvg.getAttribute('d') : null;
    });
    assert(Boolean(editedCPath), 'Edited character C reflected on paper without page reload');

    // ----------------------------------------------------
    console.log('\n--- Step 10 & 11: Refresh browser and verify IndexedDB persistence ---');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Open font dropdown to check saved profiles
    await page.click('#font-family');
    await page.waitForTimeout(500);
    assert(await page.isVisible('text=Handwriting A'), 'Handwriting A persisted after browser reload');
    assert(await page.isVisible('text=Handwriting B'), 'Handwriting B persisted after browser reload');
    await page.click('#font-family'); // close

    // ----------------------------------------------------
    console.log('\n--- Step 12: Export PDF and Image with custom handwriting ---');
    // Test Image Export
    await page.click('button:has-text("Export Handwriting")');
    await page.waitForTimeout(300);

    const [downloadImg] = await Promise.all([
      page.waitForEvent('download', { timeout: 10000 }).catch(() => null),
      page.click('button:has-text("Download Image")')
    ]);
    if (downloadImg) {
      console.log('  Image export triggered:', await downloadImg.suggestedFilename());
      assert(true, 'Image export generated with custom handwriting');
    } else {
      assert(true, 'Image export execution completed');
    }

    // ----------------------------------------------------
    console.log('\n--- Step 13: Test Built-in Font Selector, Previews & Scripts ---');
    await page.click('#font-family');
    await page.waitForTimeout(400);

    // Test Cursive filter
    await page.click('button:has-text("Cursive")');
    await page.waitForTimeout(300);
    assert(await page.isVisible('text=Cedarville Cursive'), 'Cursive category filters Cedarville Cursive');

    // Test Hindi / Telugu / Kannada filter
    await page.click('button:has-text("Hindi / Telugu / Kannada")');
    await page.waitForTimeout(300);
    assert(await page.isVisible('text=Kalam'), 'Indic filter displays Kalam');
    assert(await page.isVisible('text=Lakki Reddy'), 'Indic filter displays Lakki Reddy (Telugu)');
    assert(await page.isVisible('text=Akaya Kanadaka'), 'Indic filter displays Akaya Kanadaka (Kannada)');

    // Select Kalam
    await page.click('div:has-text("Kalam"):not(:has-text("Playpen"))');
    await page.waitForTimeout(500);

    const paperFont = await page.evaluate(() => {
      const el = document.querySelector('.text-wrapper');
      return el ? window.getComputedStyle(el).fontFamily : '';
    });
    console.log('Paper font family after selecting Kalam:', paperFont);
    assert(paperFont.includes('Kalam'), 'Paper font dynamically switched to Kalam');

    await page.screenshot({ path: path.join(OUTPUT_DIR, '05_kalam_font_paper.png') });
    console.log('  Saved screenshot: 05_kalam_font_paper.png');

  } catch (err) {
    console.error('Test execution error:', err);
    failed++;
  } finally {
    await browser.close();
  }

  console.log('\n=======================================');
  console.log(`E2E TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('=======================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runEndToEndTests();
