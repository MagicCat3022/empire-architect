import { test, expect } from '@playwright/test';
import { openPlanner, goTo } from './helpers.js';

const row = (page, id) => page.locator(`#stage-body .entry:has(.item[data-value="${id}"])`);

test('Can take now lists a civic once the empire may take it', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await page.check('#can-take');
  await expect(row(page, 'civic_technocracy')).toHaveCount(0);

  await goTo(page, 'ethics');
  await page.click('.ethic-node[data-value="ethic_materialist"]');
  await goTo(page, 'civics');
  await expect(row(page, 'civic_technocracy').getByRole('button', { name: 'Add Technocracy' })).toBeVisible();
});

test('the keyboard turns typed text into a filter and adds the first civic', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await page.locator('#stage-head h2').press('/');
  await page.keyboard.type('unity');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Remove the filter Raises Unity' })).toBeVisible();

  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('#stage-head .slot-counter')).toContainText('Slots used 1 of');
});

test('an origin the empire cannot take says why', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'origin');
  await page.locator('#stage-body .origin-face[data-value="origin_progenitor_hive"]').click();
  await expect(page.locator('#inspector .pick-reason')).toContainText('Hive Mind');
});

test('a civic the empire cannot take has no way to add it', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await page.click('#stage-body .item[data-value="civic_technocracy"]');
  await expect(page.locator('#inspector .pick-reason')).toContainText('Materialist');
  await expect(page.locator('#inspector .pick-add')).toHaveCount(0);
});

test('with every slot used no further civic can be added', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  const add = page.locator('#stage-body .entry:not(.is-chosen) .pick');
  while (await add.count()) await add.first().click();
  await expect(page.locator('#stage-body')).toContainText('slots are used');
  await page.locator('#stage-body .entry:not(.is-chosen, .is-conflict) .item').first().click();
  await expect(page.locator('#inspector .pick-add')).toBeDisabled();

  // A civic that also lacks its ethic shows both reasons.
  await page.click('#stage-body .item[data-value="civic_technocracy"]');
  await expect(page.locator('#inspector .pick-reason')).toContainText(['Materialist', 'slots are used']);
});

test('a district specialization in effect text shows its game icon', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await page.click('#stage-body .item[data-value="civic_anglers"]');
  await expect(page.locator('#inspector img[src*="district_specialization_angler"]').first()).toBeAttached();
});

test('a condition that forbids a pick asks to remove it', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'ethics');
  await page.click('.ethic-node[data-value="ethic_pacifist"]');
  await goTo(page, 'civics');
  await page.click('#stage-body [data-action="toggle"][data-value="civic_agrarian_idyll"]');
  await goTo(page, 'origin');
  await page.click('#stage-body .origin-face[data-value="origin_red_giant"]');
  await expect(page.locator('#inspector .pick-reason')).toHaveText('Remove Agrarian Idyll');
});
