const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const TARGET_URL = 'https://10015.io/tools/text-to-handwriting-converter';
const OUTPUT_DIR = path.resolve(__dirname);

(async () => {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

  console.log('Navigating...');
  await page.goto(TARGET_URL, { waitUntil: 'networkidle', timeout: 45000 });
  await page.waitForTimeout(2000);

  // Fill in sample text
  await page.fill('textarea#text', 'Hello World!\nThis is a clean-room test of text-to-handwriting realism.\nSecond paragraph with 1234567890 numbers and special characters: &%#@!');
  await page.waitForTimeout(2000);

  // Extract the inner HTML and computed styles of .paper and its children
  const paperDetails = await page.evaluate(() => {
    const paper = document.querySelector('.paper');
    if (!paper) return { error: 'No .paper found' };

    const texts = Array.from(paper.querySelectorAll('*')).map(el => ({
      tag: el.tagName,
      className: el.className,
      style: el.getAttribute('style'),
      text: el.childNodes.length === 1 && el.childNodes[0].nodeType === 3 ? el.innerText : null
    }));

    return {
      paperHtml: paper.innerHTML,
      paperStyle: {
        width: window.getComputedStyle(paper).width,
        height: window.getComputedStyle(paper).height,
        background: window.getComputedStyle(paper).background,
        backgroundImage: window.getComputedStyle(paper).backgroundImage,
        boxShadow: window.getComputedStyle(paper).boxShadow,
        position: window.getComputedStyle(paper).position
      },
      childElements: texts.slice(0, 50)
    };
  });
  fs.writeFileSync(path.join(OUTPUT_DIR, 'paper_rendering_details.json'), JSON.stringify(paperDetails, null, 2));

  // Extract all Paper options from react-select
  console.log('Opening Paper dropdown...');
  const paperDropdown = await page.$('.select.paper');
  let papers = [];
  if (paperDropdown) {
    await paperDropdown.click();
    await page.waitForTimeout(800);
    papers = await page.evaluate(() => {
      const menu = document.querySelector('.select.paper [class*="-menu"]');
      if (!menu) return [];
      return Array.from(menu.querySelectorAll('[class*="-option"]')).map(opt => {
        const previewEl = opt.querySelector('.preview');
        const bg = previewEl ? previewEl.style.background || previewEl.style.backgroundImage : null;
        return {
          text: opt.innerText.trim(),
          backgroundThumb: bg
        };
      });
    });
    // Click outside to close
    await page.click('h1');
    await page.waitForTimeout(500);
  }
  fs.writeFileSync(path.join(OUTPUT_DIR, 'papers_list.json'), JSON.stringify(papers, null, 2));

  // Extract all Ink Color options
  console.log('Opening Color dropdown...');
  const colorDropdown = await page.$('.select.color');
  let colors = [];
  if (colorDropdown) {
    await colorDropdown.click();
    await page.waitForTimeout(800);
    colors = await page.evaluate(() => {
      const menu = document.querySelector('.select.color [class*="-menu"]');
      if (!menu) return [];
      return Array.from(menu.querySelectorAll('[class*="-option"]')).map(opt => {
        const circle = opt.querySelector('[class*="circle"], [style*="background"]');
        return {
          text: opt.innerText.trim(),
          color: circle ? circle.style.background || circle.style.backgroundColor : null
        };
      });
    });
    await page.click('h1');
    await page.waitForTimeout(500);
  }
  fs.writeFileSync(path.join(OUTPUT_DIR, 'colors_list.json'), JSON.stringify(colors, null, 2));

  // Extract all Font options
  console.log('Opening Font dropdown...');
  const fontDropdown = await page.$('.select.font');
  let fontOptions = [];
  if (fontDropdown) {
    await fontDropdown.click();
    await page.waitForTimeout(800);
    fontOptions = await page.evaluate(() => {
      const menu = document.querySelector('.select.font [class*="-menu"]');
      if (!menu) return [];
      return Array.from(menu.querySelectorAll('[class*="-option"]')).map(opt => ({
        text: opt.innerText.trim(),
        fontFamily: opt.style.fontFamily || opt.querySelector('[style*="font-family"]')?.style.fontFamily
      }));
    });
    await page.click('h1');
    await page.waitForTimeout(500);
  }
  fs.writeFileSync(path.join(OUTPUT_DIR, 'fonts_list.json'), JSON.stringify(fontOptions, null, 2));

  // Let's inspect export actions: intercept network requests and download events
  console.log('Testing Export Download Image...');
  const exportBtn = await page.$('button:has-text("Export Handwriting")');
  if (exportBtn) {
    await exportBtn.click();
    await page.waitForTimeout(500);

    const downloadImageBtn = await page.$('button:has-text("Download Image")');
    if (downloadImageBtn) {
      const [download] = await Promise.all([
        page.waitForEvent('download', { timeout: 10000 }).catch(e => null),
        downloadImageBtn.click()
      ]);
      if (download) {
        const suggestedFilename = download.suggestedFilename();
        console.log('Image download triggered! Filename:', suggestedFilename);
        const savePath = path.join(OUTPUT_DIR, 'assets', suggestedFilename);
        await download.saveAs(savePath);
        console.log('Saved downloaded image to:', savePath);
      } else {
        console.log('No direct download event, checking if canvas export was used');
      }
    }
  }

  await browser.close();
  console.log('Extraction script finished.');
})();
