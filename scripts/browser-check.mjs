import assert from 'node:assert/strict';
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const origin = process.env.TEST_URL ?? 'http://127.0.0.1:4173/';
const browser = await chromium.launch({ channel: 'chrome' });
const screenshots = process.env.SCREENSHOTS;
if (screenshots) await mkdir(screenshots, { recursive: true });

try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }, { width: 320, height: 700 }]) {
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
    await link('Start guided lessons').waitFor();
    await checkWidth();
    if (screenshots) await page.screenshot({ path: `${screenshots}/home-${viewport.width}.png`, fullPage: true });
    await link('View study path').click();
    await heading('Study path').waitFor();
    await link('Write your first SQL query').click();
    await heading('Write your first SQL query').waitFor();
    await expectText(page.locator('.details').first(), 'A table has named columns');
    await page.getByRole('link', { name: 'Overview', exact: true }).click();
    await link('Start guided lessons').click();
    await heading('Pick a column with SELECT').waitFor();
    await expectText(page.locator('.lesson-nav'), 'Lesson 1 of 25');
    await checkWidth();
    if (screenshots) await page.screenshot({ path: `${screenshots}/lesson-${viewport.width}.png`, fullPage: true });
    assert.equal(await link('Next lesson').count(), 0);
    await button('Run example').click();
    await expectText(page.locator('#example-result'), 'list_cents');
    await expectText(page.locator('.progress-chip'), '0 / 190 solved');
    const sql = page.getByRole('textbox', { name: /Your SQL/ });
    await sql.fill('SELECT list_cents FROM products;');
    await button('Check answer').click();
    await expectText(page.locator('#feedback'), 'Change only the column after SELECT');
    assert.equal(await link('Next lesson').count(), 0);
    await sql.fill('SELECT name FROM products;');
    await button('Check answer').click();
    await expectText(page.locator('#feedback'), 'both datasets');
    await expectText(page.locator('#feedback'), 'one row per product');
    await link('Next lesson').click();
    await heading('Read rows and columns').waitFor();
    await page.getByRole('link', { name: 'Overview', exact: true }).click();
    await link('Continue guided lessons').click();
    await heading('Read rows and columns').waitFor();
    await page.getByRole('radio', { name: 'One order', exact: true }).check();
    await button('Check answer').click();
    await expectText(page.locator('#feedback'), 'Try again');
    await expectText(page.locator('#feedback'), 'describe together');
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

    await page.goto(`${origin}#learn/outline`);
    await heading('Guided SQL lessons').waitFor();
    await expectText(page.locator('.path-guide'), '3 of 25 complete');
    await link('Choose two columns').click();
    await heading('Choose two columns').waitFor();
    const blank = page.getByRole('textbox', { name: 'Blank 1' });
    await blank.fill('SELECT product_id, list_cents FROM products;');
    await button('Check answer').click();
    await expectText(page.locator('#feedback'), 'whole query into a blank');
    await blank.fill('SELECT');
    await button('Check answer').click();
    await expectText(page.locator('#feedback'), 'both datasets');
    await page.getByRole('link', { name: 'All lessons', exact: true }).click();
    await link('Checkpoint: Build a budget list').click();
    await heading('Checkpoint: Build a budget list').waitFor();
    await sql.fill('SELECT name, list_cents FROM products;\nWHERE list_cents <= 1200;');
    await button('Check answer').click();
    await expectText(page.locator('#feedback'), 'semicolon ends the query');
    await sql.fill('SELECT name, list_cents\nFROM products\nWHERE list_cents <= 1200\nORDER BY list_cents ASC, name ASC;');
    await button('Check answer').click();
    await expectText(page.locator('#feedback'), 'both datasets');
    await link('Next lesson').waitFor();
    await expectText(page.locator('.progress-chip'), '5 / 190 solved');
    await checkWidth();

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
    console.log(`Verified guided lessons, feedback, checkpoint, practice, progress and mock at ${viewport.width}px`);
    await context.close();
  }
} finally {
  await browser.close();
}
