const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const RAW_VIDEO_DIR = path.join(__dirname, '../media/v2_raw_video');
fs.mkdirSync(RAW_VIDEO_DIR, { recursive: true });

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

(async () => {
  console.log('Starting 1080p Playwright recorder for Dhvani V2...');
  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: {
      dir: RAW_VIDEO_DIR,
      size: { width: 1920, height: 1080 },
    },
  });

  const page = await context.newPage();

  // Scene 1: Overview Slideshow (~24s)
  await page.goto('http://localhost:8080/', { waitUntil: 'networkidle' });
  await sleep(11000); // Watch all 3 acts cycle naturally
  await page.evaluate(() => window.scrollBy({ top: 320, behavior: 'smooth' }));
  await sleep(7000);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await sleep(5500);

  // Scene 2: 3-Lane Lab (~31s)
  await page.click('text=Skip to 3-Lane Lab');
  await sleep(1500);
  await page.click('text=Run 15s Comparison');
  await sleep(13800); // Full 12.8s benchmark finishes
  await page.evaluate(() => window.scrollBy({ top: 380, behavior: 'smooth' }));
  await sleep(3000);
  await page.click('text=Why is Dhvani waiting?');
  await sleep(6000);
  await page.evaluate(() => window.scrollBy({ top: 350, behavior: 'smooth' }));
  await sleep(6500);

  // Scene 3: Patient Kiosk (~29.5s)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.click('a[href="/patient"]');
  await sleep(2500);
  await page.click('button:has-text("తెలుగు (Telugu)")');
  await sleep(3500);
  await page.click('button:has-text("हिन्दी (Hindi)")');
  await sleep(3000);
  await page.fill('input[type="text"]', 'seene mein dard aur saans phoolti hai');
  await sleep(2000);
  await page.click('button[type="submit"]');
  await sleep(7000);
  await page.click('button:has-text("हाँ (Yes)")');
  await sleep(5500);
  await page.click('button:has-text("हाँ, सब सही है")');
  await sleep(6000);

  // Scene 4: Clinician SOAP Console (~20s)
  await page.click('button:has-text("EN")');
  await page.click('a[href="/clinician"]');
  await sleep(4000);
  await page.evaluate(() => window.scrollBy({ top: 360, behavior: 'smooth' }));
  await sleep(9000);
  await page.click('button:has-text("SOAP")');
  await sleep(7000);

  // Scene 5: Architecture & Sarvam AI (~23s)
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.click('a[href="/architecture"]');
  await sleep(7000);
  await page.click('button:has-text("Configure Sarvam API Key")');
  await sleep(6000);
  await page.click('button[aria-label="Close"]');
  await sleep(10500);

  await context.close();
  await browser.close();
  console.log('Recorded raw 1080p video into media/v2_raw_video/');
})();
