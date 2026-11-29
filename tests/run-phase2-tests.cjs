const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const OUTPUT_DIR = path.join(__dirname, 'output', 'phase2');
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function runTests() {
  console.log('=== STARTING PHASE 2 AUTOMATED TEST SUITE ===');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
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
    console.log('\n--- 1. Testing Core Application & Navigation ---');
    await page.goto('http://localhost:5173', { waitUntil: 'networkidle', timeout: 15000 });
    assert(await page.title() !== '', 'Page loaded successfully');

    // Screenshot 1: Desktop Main Handwriting View
    await page.screenshot({ path: path.join(OUTPUT_DIR, '01_handwriting_desktop_1440.png'), fullPage: false });
    console.log('  Saved screenshot: 01_handwriting_desktop_1440.png');

    console.log('\n--- 2. Verifying Handwriting Rendering & Word Spacing Fix ---');
    // Check that words have bounding box separation
    const spacingMetrics = await page.evaluate(() => {
      const words = Array.from(document.querySelectorAll('.text-main .hw'));
      if (words.length === 0) return { error: 'No words found' };
      const gaps = [];
      for (let i = 0; i < Math.min(words.length - 1, 8); i++) {
        const r1 = words[i].getBoundingClientRect();
        const r2 = words[i + 1].getBoundingClientRect();
        // Check if on same line (similar top)
        if (Math.abs(r1.top - r2.top) < 15) {
          gaps.push({
            word1: words[i].innerText.trim(),
            word2: words[i + 1].innerText.trim(),
            gap: r2.left - r1.right,
          });
        }
      }
      return { count: words.length, gaps };
    });

    console.log('Spacing metrics:', JSON.stringify(spacingMetrics));
    assert(spacingMetrics.count > 1, 'Multiple word spans found in document');
    const allGapsPositive = spacingMetrics.gaps && spacingMetrics.gaps.length > 0 && spacingMetrics.gaps.every((g) => g.gap >= 3);
    assert(allGapsPositive, 'Every word on line has >= 3px physical bounding box spacing (no glued words)');

    // Test text alteration and word spacing verification
    await page.fill('#text', 'Turn digital text into realistic handwriting. Every word is subtly tilted.');
    await page.waitForTimeout(500);
    const testTextGaps = await page.evaluate(() => {
      const words = Array.from(document.querySelectorAll('.text-main .hw'));
      const gaps = [];
      for (let i = 0; i < Math.min(words.length - 1, 6); i++) {
        const r1 = words[i].getBoundingClientRect();
        const r2 = words[i + 1].getBoundingClientRect();
        if (Math.abs(r1.top - r2.top) < 15) {
          gaps.push(r2.left - r1.right);
        }
      }
      return gaps;
    });
    assert(testTextGaps.length >= 3 && testTextGaps.every(g => g > 3), 'Dynamic text updates preserve natural word gaps');

    console.log('\n--- 3. Testing Module 2: Your Font (Handwriting to Font Converter) ---');
    await page.click('button:has-text("Your Font")');
    await page.waitForTimeout(600);
    assert(await page.isVisible('text=Draw Your Own Handwriting Font'), 'Your Font module rendered');

    // Test Alphabet and category switching
    await page.click('button:has-text("Cyrillic")');
    await page.waitForTimeout(300);
    assert(await page.isVisible('text=Select Character to Draw'), 'Cyrillic alphabet loaded');

    await page.click('button:has-text("Latin")');
    await page.click('button:has-text("lowercase")');
    await page.waitForTimeout(300);

    // Draw on canvas
    const canvas = await page.$('canvas');
    if (canvas) {
      const box = await canvas.boundingBox();
      if (box) {
        await page.mouse.move(box.x + 100, box.y + 150);
        await page.mouse.down();
        await page.mouse.move(box.x + 150, box.y + 120);
        await page.mouse.move(box.x + 200, box.y + 200);
        await page.mouse.up();
      }
    }
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUTPUT_DIR, '02_your_font_drawn.png'), fullPage: false });
    console.log('  Saved screenshot: 02_your_font_drawn.png');

    console.log('\n--- 4. Testing Module 3: Scanned PDF Converter ---');
    await page.click('button:has-text("Scanned PDF")');
    await page.waitForTimeout(600);
    assert(await page.isVisible('text=Turn Any Document Into a Realistic Scan'), 'Scanned PDF module rendered');

    // Switch presets
    await page.click('button:has-text("Photocopy")');
    await page.waitForTimeout(400);
    assert(await page.isVisible('canvas'), 'Scanner canvas rendered with Photocopy preset');

    await page.click('button:has-text("Aged Paper")');
    await page.waitForTimeout(400);
    await page.screenshot({ path: path.join(OUTPUT_DIR, '03_scanned_pdf_aged.png'), fullPage: false });
    console.log('  Saved screenshot: 03_scanned_pdf_aged.png');

    console.log('\n--- 5. Testing Module 4: Graph Paper Generator ---');
    await page.click('button:has-text("Graph Paper")');
    await page.waitForTimeout(600);
    assert(await page.isVisible('text=Printable Grid, Dot, Isometric & Hexagonal Paper'), 'Graph Paper module rendered');

    // Switch grid types
    await page.click('button:has-text("Dot grid")');
    await page.waitForTimeout(300);
    assert(await page.isVisible('svg circle'), 'Dot grid SVG circles generated');

    await page.click('button:has-text("Isometric")');
    await page.waitForTimeout(300);
    assert(await page.isVisible('svg line'), 'Isometric SVG lines generated');

    await page.click('button:has-text("Hexagons")');
    await page.waitForTimeout(300);
    assert(await page.isVisible('svg polygon'), 'Hexagonal SVG polygons generated');

    await page.screenshot({ path: path.join(OUTPUT_DIR, '04_graph_paper_hexagons.png'), fullPage: false });
    console.log('  Saved screenshot: 04_graph_paper_hexagons.png');

    console.log('\n--- 6. Testing Module 5: Handwriting Worksheets ---');
    await page.click('button:has-text("Worksheets")');
    await page.waitForTimeout(600);
    assert(await page.isVisible('text=Create Custom Tracing & Practice Worksheets'), 'Worksheets module rendered');

    // Switch modes
    await page.click('button:has-text("The Alphabet")');
    await page.waitForTimeout(300);
    assert(await page.isVisible('text=Alphabet Tracing Practice'), 'Alphabet mode loaded');

    await page.click('button:has-text("Numbers 0–9")');
    await page.waitForTimeout(300);
    assert(await page.isVisible('text=Numbers 0 to 9 Practice'), 'Numbers mode loaded');

    await page.screenshot({ path: path.join(OUTPUT_DIR, '05_worksheets_numbers.png'), fullPage: false });
    console.log('  Saved screenshot: 05_worksheets_numbers.png');

    console.log('\n--- 7. Testing Responsive Viewports (Tablet & Mobile) ---');
    // Tablet Viewport (768px)
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.click('button:has-text("Handwriting")');
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUTPUT_DIR, '06_handwriting_tablet_768.png'), fullPage: false });
    console.log('  Saved screenshot: 06_handwriting_tablet_768.png');

    // Mobile Viewport (375px)
    await page.setViewportSize({ width: 375, height: 812 });
    await page.waitForTimeout(500);
    await page.screenshot({ path: path.join(OUTPUT_DIR, '07_handwriting_mobile_375.png'), fullPage: false });
    console.log('  Saved screenshot: 07_handwriting_mobile_375.png');

  } catch (err) {
    console.error('Test execution error:', err);
    failed++;
  } finally {
    await browser.close();
  }

  console.log('\n=======================================');
  console.log(`TEST SUMMARY: ${passed} PASSED, ${failed} FAILED`);
  console.log('=======================================');

  if (failed > 0) {
    process.exit(1);
  }
}

runTests();
