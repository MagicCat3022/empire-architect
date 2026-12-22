import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import { openPlanner, goTo } from './helpers.js';

async function menuAction(page, action) {
  await page.click('#menu-btn');
  await page.click(`#menu [data-action="${action}"]`);
}

const readSaved = page => page.evaluate(() => JSON.parse(localStorage.getItem('eac.planner.1')).saved);

test('loading an older build file saves a copy and leaves the newer saved empire unchanged', async ({ page }) => {
  await openPlanner(page);
  await page.click('[data-action="pick-species"][data-value="MACHINE"]');
  // The Species, Origin and Civics screens have no empire sheet, so the name is set on Ethics.
  await goTo(page, 'ethics');
  await page.fill('#name', 'Save Safety');
  await goTo(page, 'species');

  await menuAction(page, 'save');
  await expect(page.locator('#notice')).toHaveText('Saved "Save Safety"');

  await page.click('#menu-btn');
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.click('#menu [data-action="download-build"]'),
  ]);
  expect(download.suggestedFilename()).toBe('Save Safety.json');
  const fileText = fs.readFileSync(await download.path(), 'utf8');
  const file = JSON.parse(fileText);
  expect(file.build.name).toBe('Save Safety');
  expect(file.build.species).toBe('MACHINE');

  await page.click('[data-action="pick-species"][data-value="HUM"]');
  await menuAction(page, 'save');
  await expect(page.locator('#notice')).toHaveText('Saved "Save Safety"');
  const newerSaved = await readSaved(page);
  expect(newerSaved).toHaveLength(1);
  expect(newerSaved[0].name).toBe('Save Safety');
  expect(newerSaved[0].species).toBe('HUM');

  await page.click('#menu-btn');
  const [chooser] = await Promise.all([
    page.waitForEvent('filechooser'),
    page.click('#menu [data-action="load-build-file"]'),
  ]);
  await chooser.setFiles({ name: 'Save Safety.json', mimeType: 'application/json', buffer: Buffer.from(fileText) });
  await expect(page.locator('#stage-head h2')).toHaveText('Review');
  await expect(page.locator('#notice')).toHaveText('Opened "Save Safety".');
  expect(await readSaved(page)).toEqual(newerSaved);

  await menuAction(page, 'save');
  await expect(page.locator('#notice')).toHaveText('Saved "Save Safety (2)"');
  const saved = await readSaved(page);
  expect(saved).toHaveLength(2);
  expect(saved.find(entry => entry.name === 'Save Safety')).toEqual(newerSaved[0]);
  expect(saved.find(entry => entry.name === 'Save Safety (2)').species).toBe('MACHINE');

  await menuAction(page, 'saved');
  const cards = page.locator('#sheet .saved-card');
  await expect(cards).toHaveCount(2);
  await expect(cards.nth(0).locator('h3')).toHaveText('Save Safety (2)');
  await expect(cards.nth(0)).toContainText('Machine');
  await expect(cards.nth(1).locator('h3')).toHaveText('Save Safety');
  await expect(cards.nth(1)).toContainText('Humanoid');
});
