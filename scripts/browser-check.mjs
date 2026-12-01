import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const origin = process.env.TEST_URL ?? 'http://127.0.0.1:4173/';
const browser = await chromium.launch({ channel: 'chrome' });
const screenshots = process.env.SCREENSHOTS;
if (screenshots) await mkdir(screenshots, { recursive: true });

try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    const context = await browser.newContext({ viewport, isMobile: viewport.width < 500, hasTouch: viewport.width < 500, reducedMotion: 'reduce' });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('dialog', dialog => dialog.accept());
    const expectText = async (locator, text) => {
      try { await locator.filter({ hasText: text }).waitFor({ timeout: 9000 }); }
      catch (error) { throw new Error(`${error.message}\nActual: ${(await locator.allTextContents()).join(' ')}\nPage errors: ${errors.join('; ')}`); }
    };
    const heading = title => page.getByRole('heading', { name: title, exact: true });
    const button = name => page.getByRole('button', { name, exact: true });
    const link = name => page.getByRole('link', { name });
    const checkWidth = async () => assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Horizontal overflow at ${viewport.width}`);

    await page.goto(origin);
    await heading('SQL interview prep for analysts').waitFor();
    await expectText(page.locator('.tag'), '190 practice questions');
    await link('Start practice').waitFor();
    await checkWidth();
    if (screenshots) await page.screenshot({ path: `${screenshots}/home-${viewport.width}.png`, fullPage: true });
    await link('View study path').click();
    await heading('Study path').waitFor();
    await link('Write your first SQL query').click();
    await heading('Write your first SQL query').waitFor();
    await expectText(page.locator('.details').first(), 'A table has named columns');
    await page.getByRole('link', { name: 'Overview', exact: true }).click();
    await link('Start practice').click();
    await heading('What does one row represent?').waitFor();
    await page.getByRole('radio', { name: 'One order', exact: true }).check();
    await button('Check answer').click();
    await expectText(page.locator('#feedback'), 'Try again');
    await button('Save question').click();
    await link('Review').first().click();
    await heading('Review and progress').waitFor();
    assert.equal(await link('What does one row represent?').count(), 2);
    await link('What does one row represent?').first().click();
    await page.getByRole('radio', { name: 'One product', exact: true }).check();
    await button('Check answer').click();
    await expectText(page.locator('#feedback'), 'Correct');
    await link('Next exercise').click();
    await heading('Choose the input table').waitFor();
    await page.getByRole('textbox', { name: 'Blank 1' }).fill('products');
    await button('Check answer').click();
    await expectText(page.locator('#feedback'), 'both datasets');
    await link('Next exercise').click();
    await heading('List the product names').waitFor();
    await page.locator('summary').filter({ hasText: /^products$/ }).click();
    await button('Preview rows').click();
    await expectText(page.locator('[data-preview-result="products"]'), 'Notebook');
    const sql = page.getByRole('textbox', { name: /Your SQL/ });
    await sql.fill('SELECT name FROM products;');
    await button('Run SQL').click();
    await expectText(page.locator('#feedback'), 'Sample results');
    await button('Check answer').click();
    await expectText(page.locator('#feedback'), 'both datasets');
    await checkWidth();
    if (screenshots) await page.screenshot({ path: `${screenshots}/practice-${viewport.width}.png`, fullPage: true });
    await page.reload();
    await heading('List the product names').waitFor();
    assert.equal(await sql.inputValue(), 'SELECT name FROM products;');
    await expectText(page.locator('.progress-chip'), '3 / 190 solved');

    await page.getByRole('link', { name: 'Mock', exact: true }).click();
    await button('Start 30-minute mock').click();
    await expectText(page.locator('#clock'), /29:|30:00/);
    await page.getByRole('radio', { name: "orders WHERE status = 'completed'", exact: true }).check();
    await button('Next →').click();
    await page.getByRole('textbox', { name: 'Blank 1' }).fill('IS NULL');
    await page.reload();
    assert.equal(await page.getByRole('textbox', { name: 'Blank 1' }).inputValue(), 'IS NULL');
    await button('Submit mock').click();
    await heading('2 / 8 correct').waitFor();
    await page.reload();
    await heading('2 / 8 correct').waitFor();
    await button('Return to mock setup').click();
    await expectText(page.locator('section.panel').last(), '2 / 8');

    assert.deepEqual(errors, []);
    console.log(`Verified practice formats, schema previews, reload persistence, review and mock at ${viewport.width}px`);
    await context.close();
  }
} finally {
  await browser.close();
}
