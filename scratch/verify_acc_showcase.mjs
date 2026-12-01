import { chromium } from 'playwright';
import path from 'path';

const ARTIFACT_DIR = 'C:/Users/DUNG/.gemini/antigravity/brain/bf84e052-a2e4-4a17-821b-d1bac1aac926';

async function run() {
  console.log('Launching browser with system channel...');
  const browser = await chromium.launch({ headless: true, channel: 'msedge' });

  // 1. Desktop Test
  const desktopContext = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    locale: 'ko-KR'
  });
  const page = await desktopContext.newPage();

  console.log('Navigating to Da Nang page (Desktop)...');
  await page.goto('http://127.0.0.1:3000/destinations/da-nang#accommodation', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);

  const accSection = page.locator('#accommodation');
  await accSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(1000);

  // Check initial state
  const title = await page.locator('.acc-editorial-title').textContent();
  const price = await page.locator('.acc-price-value').textContent();
  const isChosenBadgeVisible = await page.locator('.acc-hero-chosen-badge').isVisible();
  console.log(`Initial Desktop - Title: "${title?.trim()}", Price: "${price?.trim()}", ChosenBadge: ${isChosenBadgeVisible}`);

  // Take initial desktop screenshot
  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'task_acc_v2_desktop_initial.png'),
    fullPage: false
  });
  console.log('Saved task_acc_v2_desktop_initial.png');

  // Select 3rd property (Premier Village Danang Resort)
  console.log('Clicking thumbnail 3 (Premier Village)...');
  const thumbs = page.locator('.acc-thumbnail-card');
  await thumbs.nth(2).click();
  await page.waitForTimeout(1000);

  const pvTitle = await page.locator('.acc-editorial-title').textContent();
  const quoteBadge = await page.locator('.acc-quote-badge').textContent();
  console.log(`Premier Village - Title: "${pvTitle?.trim()}", QuoteBadge: "${quoteBadge?.trim()}"`);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'task_acc_v2_desktop_quote_property.png'),
    fullPage: false
  });
  console.log('Saved task_acc_v2_desktop_quote_property.png');

  // Click Add to Trip
  console.log('Clicking Add to Trip button...');
  await page.locator('.acc-btn-add-trip').click();
  await page.waitForTimeout(600);

  const buttonText = await page.locator('.acc-btn-add-trip').textContent();
  const chosenBadgeNow = await page.locator('.acc-hero-chosen-badge').isVisible();
  console.log(`After Add - Button: "${buttonText?.trim()}", ChosenBadge: ${chosenBadgeNow}`);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'task_acc_v2_desktop_selected.png'),
    fullPage: false
  });
  console.log('Saved task_acc_v2_desktop_selected.png');

  // Open Explore Property Modal
  console.log('Opening Explore Property Modal...');
  await page.locator('.acc-btn-explore').click();
  await page.waitForSelector('.acc-modal-overlay', { state: 'visible' });
  await page.waitForTimeout(600);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'task_acc_v2_desktop_modal.png'),
    fullPage: false
  });
  console.log('Saved task_acc_v2_desktop_modal.png');

  // Close modal with ESC
  console.log('Closing modal with ESC...');
  await page.keyboard.press('Escape');
  await page.waitForSelector('.acc-modal-overlay', { state: 'detached' });
  await page.waitForTimeout(400);

  // Click View All Accommodations
  console.log('Clicking View All Accommodations...');
  await page.locator('.acc-btn-view-all').click();
  await page.waitForSelector('.acc-toast', { state: 'visible' });
  await page.waitForTimeout(400);

  await page.screenshot({
    path: path.join(ARTIFACT_DIR, 'task_acc_v2_desktop_toast.png'),
    fullPage: false
  });
  console.log('Saved task_acc_v2_desktop_toast.png');

  await desktopContext.close();

  // 2. Mobile Test (390x844)
  console.log('Testing Mobile Viewport...');
  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    locale: 'ko-KR',
    isMobile: true
  });
  const mobilePage = await mobileContext.newPage();
  await mobilePage.goto('http://127.0.0.1:3000/destinations/da-nang#accommodation', { waitUntil: 'networkidle' });
  await mobilePage.waitForTimeout(2000);

  const mobileAcc = mobilePage.locator('#accommodation');
  await mobileAcc.scrollIntoViewIfNeeded();
  await mobilePage.waitForTimeout(1000);

  await mobilePage.screenshot({
    path: path.join(ARTIFACT_DIR, 'task_acc_v2_mobile_initial.png'),
    fullPage: false
  });
  console.log('Saved task_acc_v2_mobile_initial.png');

  // Toggle Language to VI
  console.log('Testing Vietnamese localization...');
  // Find language switch or set local storage / reload
  await mobilePage.evaluate(() => {
    localStorage.setItem('superez_language', 'vi');
    window.dispatchEvent(new Event('storage'));
  });
  await mobilePage.goto('http://127.0.0.1:3000/destinations/da-nang#accommodation', { waitUntil: 'networkidle' });
  await mobilePage.waitForTimeout(2000);
  await mobilePage.locator('#accommodation').scrollIntoViewIfNeeded();
  await mobilePage.waitForTimeout(1000);

  await mobilePage.screenshot({
    path: path.join(ARTIFACT_DIR, 'task_acc_v2_mobile_vi.png'),
    fullPage: false
  });
  console.log('Saved task_acc_v2_mobile_vi.png');

  await mobileContext.close();
  await browser.close();
  console.log('All verification steps and screenshots completed successfully!');
}

run().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
