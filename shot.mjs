import { chromium } from 'playwright';

const base = 'http://localhost:4173/eyadaty-clinic-app';
const out = '/downloads/projects/screens';
const browser = await chromium.launch();
const errors = [];

const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, deviceScaleFactor: 1, locale: 'ar-EG' });
const page = await ctx.newPage();
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));

const today = new Date();
const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

await page.goto(base + '/', { waitUntil: 'networkidle' });
await page.screenshot({ path: out + '/01-home.png', fullPage: true });

await page.goto(base + '/doctors?specialty=dental', { waitUntil: 'networkidle' });
await page.screenshot({ path: out + '/02-doctors.png', fullPage: true });

await page.goto(base + '/doctors/d-mona', { waitUntil: 'networkidle' });
await page.screenshot({ path: out + '/03-doctor.png', fullPage: true });

// book a slot with d-mona (future day)
await page.locator('.slot').first().click();
await page.locator('input[placeholder="مثال: سارة محمد"]').fill('سارة محمد');
await page.locator('input[placeholder="01xxxxxxxxx"]').fill('01012345678');
await page.locator('button[type=submit]').click();
await page.waitForSelector('.confirmation');
await page.screenshot({ path: out + '/04-confirmation.png', fullPage: true });

// book today with a doctor who works today, so the clinic board has rows
await page.goto(base + '/doctors/d-omar', { waitUntil: 'networkidle' });
const todayChip = page.locator('.day-chip').first();
await todayChip.click();
await page.locator('.slot').nth(1).click();
await page.locator('input[placeholder="مثال: سارة محمد"]').fill('أحمد يوسف');
await page.locator('input[placeholder="01xxxxxxxxx"]').fill('01198765432');
await page.locator('button[type=submit]').click();
await page.waitForSelector('.confirmation');

await page.goto(base + '/bookings', { waitUntil: 'networkidle' });
await page.screenshot({ path: out + '/05-bookings.png', fullPage: true });

await page.goto(base + '/admin', { waitUntil: 'networkidle' });
await page.locator('input[type=date]').fill(todayKey);
await page.waitForTimeout(300);
await page.screenshot({ path: out + '/06-admin.png', fullPage: true });

const mobile = await browser.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, locale: 'ar-EG' });
const mpage = await mobile.newPage();
await mpage.goto(base + '/', { waitUntil: 'networkidle' });
await mpage.screenshot({ path: out + '/07-mobile-home.png', fullPage: true });
await mpage.goto(base + '/doctors/d-omar', { waitUntil: 'networkidle' });
await mpage.screenshot({ path: out + '/08-mobile-doctor.png', fullPage: true });

console.log('TODAY:', todayKey, 'CONSOLE_ERRORS:', JSON.stringify(errors));
await browser.close();
