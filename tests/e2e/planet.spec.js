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
  await expect(page.locator('#modal')).toBeHidden();
  await expect(page.locator('[data-action="planet-goal"][data-value="trade"]')).toBeFocused();
  const after = await jobs(page);
  expect(after.trader).toBe(600);
  expect(after.physicist).toBeUndefined();
  expect(errors).toEqual([]);
});

test('the starting buildings are the ones the homeworld has', async ({ page }) => {
  const errors = await openPlanner(page);
  await goTo(page, 'planet');
  await page.click('[data-action="planet-start"]');
  const built = await page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('eac.planner.1')).build.buildings));
  expect(built).toContain('building_capital');
  expect(built).not.toContain('building_class_4_singularity');
  expect(errors).toEqual([]);
});

test('an Add a job entry shows what adding those workers does to the balance', async ({ page }) => {
  const errors = await openColony(page);
  const figures = locator => locator.evaluateAll(spans => Object.fromEntries(spans.map(span =>
    [span.querySelector('.ricon').title, Number(span.querySelector('b').textContent.replace('−', '-'))])));
  const balance = () => page.locator('.balance .res').evaluateAll(cards => Object.fromEntries(cards.map(card =>
    [card.querySelector('small').textContent, Number(card.querySelector('b').textContent.replace('−', '-'))])));
  const before = await balance();
  await page.click('[data-action="planet-add"]');
  const pick = page.locator('#modal [data-action="planet-pick"][data-value="artisan"]');
  const listed = await figures(page.locator('#modal li', { has: page.locator('[data-action="planet-pick"][data-value="artisan"]') }).locator('.r > span:has(.ricon)'));
  await pick.click();
  const after = await balance();
  for (const [resource, value] of Object.entries(listed)) {
    expect((after[resource] || 0) - (before[resource] || 0)).toBeCloseTo(value, 1);
  }
  expect(Object.keys(listed).length).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test('the building list is narrowed by the typed search', async ({ page }) => {
  const errors = await openColony(page);
  await page.click('[data-action="planet-buildings"]');
  const rows = page.locator('#modal .catalogue li');
  const all = await rows.count();
  await page.fill('#planet-search', 'research lab');
  await expect(rows.first().locator('.jn')).toContainText('Lab');
  expect(await rows.count()).toBeLessThan(all);
  expect(errors).toEqual([]);
});

test('a job row names the edict that changes it, with its amounts, and nothing vague', async ({ page }) => {
  const errors = await openColony(page);
  await page.click('[data-action="planet-add"]');
  await page.locator('#modal [data-action="planet-pick"][data-value="artisan"]').click();
  const line = page.locator('[data-planet-job="artisan"] .choice');
  await expect(line).toContainText('Industrial Subsidies');
  await expect(line.locator('.ricon').first()).toBeVisible();
  await expect(page.locator('.work')).not.toContainText('depends');
  expect(errors).toEqual([]);
});
