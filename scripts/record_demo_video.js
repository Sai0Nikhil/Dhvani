const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const RAW_VIDEO_DIR = path.join(__dirname, '../media/raw_video');
fs.mkdirSync(RAW_VIDEO_DIR, { recursive: true });

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

(async () => {
  console.log('🎬 Starting Automated 1080p Dhavni Demo Video Recorder...');
  const startTime = Date.now();

  const browser = await chromium.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--window-size=1920,1080',
      '--disable-gpu',
      '--autoplay-policy=no-user-gesture-required'
    ]
  });

  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 },
    recordVideo: {
      dir: RAW_VIDEO_DIR,
      size: { width: 1920, height: 1080 }
    }
  });

  const page = await context.newPage();
  console.log('Navigating to http://localhost:8080...');
  await page.goto('http://localhost:8080', { waitUntil: 'networkidle' });

  // ==========================================
  // SCENE 1: The Hook & Introduction (0 to 23s)
  // Audio: "Listen to that cutoff... Meet Dhavni..."
  // ==========================================
  console.log('--- SCENE 1: Cinematic Intro & Hook (0 - 23s) ---');
  await sleep(4000); // Let initial intro act play

  // Skip intro to reveal Studio Lab
  await page.evaluate(() => {
    if (typeof skipIntro === 'function') skipIntro('lab');
  });
  await sleep(1500);

  // Smooth scroll to hero section
  await page.evaluate(() => window.scrollTo({ top: 100, behavior: 'smooth' }));
  await sleep(3500);

  // Focus on Kamla Devi intake case card
  await page.evaluate(() => window.scrollTo({ top: 220, behavior: 'smooth' }));
  
  // Wait out the rest of Scene 1
  while ((Date.now() - startTime) < 23000) {
    await sleep(200);
  }

  // ==========================================
  // SCENE 2: The Three-Lane Live Benchmark (23s to 70s)
  // Audio: "Here is the exact same audio stream... Lane A 3 cutoffs... Dhavni 0 cutoffs"
  // ==========================================
  console.log('--- SCENE 2: Three-Lane Benchmark (23s - 70s) ---');
  await page.evaluate(() => {
    const el = document.getElementById('play-demo-btn');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await sleep(1500);

  console.log('Triggering Three-Lane Benchmark...');
  await page.evaluate(() => {
    const btn = document.getElementById('play-demo-btn');
    if (btn) btn.click();
  });

  // Watch the benchmark execute (takes ~15.5 seconds)
  await sleep(17000);

  // Show the outcome verdict bar
  await page.evaluate(() => window.scrollBy({ top: 120, behavior: 'smooth' }));
  await sleep(3000);

  // Open "Why is Dhavni Waiting?" Live Diagnostic Breakdown
  console.log('Opening "Why is Dhavni Waiting?" diagnostics...');
  await page.evaluate(() => {
    const det = document.querySelector('details');
    if (det) det.open = true;
  });
  await sleep(2000);
  await page.evaluate(() => window.scrollBy({ top: 180, behavior: 'smooth' }));

  // Wait out the rest of Scene 2
  while ((Date.now() - startTime) < 70000) {
    await sleep(200);
  }

  // ==========================================
  // SCENE 3: Acoustic Telemetry & Patient Experience (70s to 98s)
  // Audio: "In live mic mode... speaks calming reassurance... large yes/no touch targets"
  // ==========================================
  console.log('--- SCENE 3: Speech-Effort Telemetry & Patient View (70s - 98s) ---');
  await page.evaluate(() => {
    const metrics = document.getElementById('stat-rate');
    if (metrics) metrics.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else window.scrollBy({ top: 300, behavior: 'smooth' });
  });
  await sleep(4000);

  // Switch to Patient Experience View
  console.log('Switching to Patient Experience...');
  await page.evaluate(() => {
    if (typeof switchViewMode === 'function') switchViewMode('patient');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  await sleep(3000);

  // Hover over the warm breathing orb
  await page.evaluate(() => window.scrollBy({ top: 150, behavior: 'smooth' }));
  await sleep(3000);

  // Test 1-Tap Language Switcher (Hindi <-> English)
  console.log('Toggling language on Patient view...');
  await page.evaluate(() => {
    const toggleBtn = document.querySelector('button[onclick="toggleHindiEnglish()"]');
    if (toggleBtn) toggleBtn.click();
  });
  await sleep(2500);

  // Switch back to Hindi
  await page.evaluate(() => {
    const toggleBtn = document.querySelector('button[onclick="toggleHindiEnglish()"]');
    if (toggleBtn) toggleBtn.click();
  });
  await sleep(2000);

  // Patient clicks "हाँ (Yes)" to confirm exertional dyspnea
  console.log('Patient clicks हाँ (Yes) touch target...');
  await page.evaluate(() => {
    const yesBtn = document.getElementById('patient-btn-yes');
    if (yesBtn) yesBtn.click();
    else if (typeof recordBinaryAnswer === 'function') recordBinaryAnswer('yes');
  });
  await sleep(4000);

  // Wait out the rest of Scene 3
  while ((Date.now() - startTime) < 98500) {
    await sleep(200);
  }

  // ==========================================
  // SCENE 4: Deterministic Red Flags & Clinician SOAP Card (98s to 132s)
  // Audio: "For safety, Dhavni never uses generative LLMs... SOAP note... FHIR JSON"
  // ==========================================
  console.log('--- SCENE 4: SOAP Card & Emergency Dispatch (98s - 132s) ---');
  // Switch back to Lab Studio View
  await page.evaluate(() => {
    if (typeof switchViewMode === 'function') switchViewMode('lab');
  });
  await sleep(1500);

  // Scroll to Dialogue State Machine Stepper & Red Flag Banner
  await page.evaluate(() => {
    const banner = document.getElementById('red-flag-banner');
    if (banner) banner.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await sleep(4000);

  // Scroll to Clinician Intake Note (SOAP Card)
  await page.evaluate(() => {
    const soapH = document.getElementById('soap-s-native');
    if (soapH) soapH.scrollIntoView({ behavior: 'smooth', block: 'center' });
    else window.scrollBy({ top: 350, behavior: 'smooth' });
  });
  await sleep(4500);

  // Patient / Clinician confirms readback
  console.log('Confirming readback summary -> Dispatching to Queue #A-42...');
  await page.evaluate(() => {
    if (typeof patientCorrectionConfirm === 'function') patientCorrectionConfirm();
  });
  await sleep(4000);

  // Focus on the verified badge with TOKEN #A-42 and updated SOAP plan
  await page.evaluate(() => {
    const verifyBox = document.getElementById('readback-verify-box');
    if (verifyBox) verifyBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  await sleep(4000);

  // Hover over Download FHIR JSON button
  await page.evaluate(() => {
    const btn = document.querySelector('button[onclick="downloadJsonFhir()"]');
    if (btn) btn.classList.add('ring-4', 'ring-[#0E8E8E]');
  });
  await sleep(2500);

  // Wait out the rest of Scene 4
  while ((Date.now() - startTime) < 132500) {
    await sleep(200);
  }

  // ==========================================
  // SCENE 5: Honest Limits, Unit Tests & Closing (132s to 166s)
  // Audio: "An honest limit... 12 unit tests... She wasn't quiet because nothing was wrong..."
  // ==========================================
  console.log('--- SCENE 5: Honest Limits & Closing (132s - 166s) ---');
  // Scroll smoothly back to top to showcase the full warm dashboard
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
  await sleep(4000);

  // Highlight zero-key mode badge
  await page.evaluate(() => {
    const badge = document.getElementById('voice-engine-label');
    if (badge) badge.classList.add('scale-110');
  });
  await sleep(4000);

  // Showcase complete unified aesthetic
  await page.evaluate(() => window.scrollTo({ top: 200, behavior: 'smooth' }));
  await sleep(5000);

  // Final hold on title and subtitle
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'smooth' }));

  while ((Date.now() - startTime) < 166000) {
    await sleep(200);
  }

  console.log('Closing browser context to finalize video recording...');
  await page.close();
  await context.close();
  await browser.close();

  const totalSec = ((Date.now() - startTime) / 1000).toFixed(1);
  console.log(`✅ Raw screen recording completed in ${totalSec}s!`);
})();
