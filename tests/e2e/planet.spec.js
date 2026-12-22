import { test, expect } from '@playwright/test';
import { openPlanner, goTo } from './helpers.js';

const jobs = page => page.evaluate(() => JSON.parse(localStorage.getItem('eac.planner.1')).build.jobs);
const short = page => page.locator('.balance .res.short');

async function openColony(page) {
  const errors = await openPlanner(page);
  await goTo(page, 'planet');
  await page.click('[data-action="planet-add"]');
  await page.locator('#modal [data-action="planet-pick"][data-value="physicist"]').click();
  return errors;
}

test('the shortage fix closes every shortage and Undo takes it back', async ({ page }) => {
  const errors = await openColony(page);
  await expect(short(page)).not.toHaveCount(0);
  const before = await jobs(page);

  await page.click('[data-action="planet-fix"]');
  await expect(short(page)).toHaveCount(0);

  await page.click('[data-action="planet-undo"]');
  expect(await jobs(page)).toEqual(before);
  expect(errors).toEqual([]);
});

test('a goal replaces the jobs only after the player confirms', async ({ page }) => {
  const errors = await openColony(page);
  const before = await jobs(page);

  await page.click('[data-action="planet-goal"][data-value="trade"]');
  await page.click('[data-action="confirm-no"]');
  expect(await jobs(page)).toEqual(before);

  await page.click('[data-action="planet-goal"][data-value="trade"]');
  await page.click('[data-action="confirm-yes"]');
  const after = await jobs(page);
  expect(after.trader).toBe(600);
  expect(after.physicist).toBeUndefined();
  expect(errors).toEqual([]);
});
