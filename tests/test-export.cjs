const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

async function testExport() {
  console.log('Testing Export Menu with AI Cloned Handwriting...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Click Export Menu button
  const exportBtn = page.locator('button:has-text("Export Handwriting")').first();
  await exportBtn.click();
  await page.waitForTimeout(500);

  // Check dropdown options
  const exportImageBtn = page.locator('button:has-text("Download Current Page as Image")').first();
  const exportPdfBtn = page.locator('button:has-text("Download Current Page as PDF")').first();

  console.log('Export buttons visible:', await exportImageBtn.isVisible(), await exportPdfBtn.isVisible());

  await page.screenshot({ path: path.join(__dirname, 'output', 'ai_clone', '11_export_menu.png') });
  console.log('Saved 11_export_menu.png');

  await browser.close();
  console.log('Export verification completed!');
}

testExport();
