import { test, expect } from '@playwright/test';
import { openPlanner, goTo } from './helpers.js';

const row = (page, id) => page.locator(`#stage-body .entry:has(.item[data-value="${id}"])`);
const tile = (page, id) => page.locator(`#stage-body .origin-face[data-value="${id}"]`);
const title = page => page.locator('#inspector .pick-detail h2');

test('a blocked origin names the pick it needs, and a met need reports no conflict', async ({ page }) => {
  await openPlanner(page);
  await page.click('[data-action="pick-species"][data-value="MAM"]');
  await goTo(page, 'origin');
  await tile(page, 'origin_lithoid').click();
  await expect(page.locator('#inspector .pick-reason').first()).toContainText('Needs a Lithoid species');
  // The nomadic origin makes the empire nomadic itself, so only its ethic is missing.
  await tile(page, 'origin_sacred_path').click();
  await expect(page.locator('#inspector .pick-reason')).toHaveText('Needs Spiritualist');
  await tile(page, 'origin_endbringers').click();
  const needs = page.locator('#inspector .conditions').first();
  await expect(needs).toContainText('A non-Machine species');
  await expect(needs).not.toContainText('conflicts with');
});

test('a settled origin in the way of a nomadic pick is swapped, not just removed', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'origin');
  await page.click('#stage-body [data-action="toggle"][data-value="origin_lithoid"]');
  // Another origin takes the place of the settled one, so only its ethic is missing.
  await tile(page, 'origin_sacred_path').click();
  await expect(page.locator('#inspector .pick-reason')).toHaveText('Needs Spiritualist');
  await goTo(page, 'civics');
  await page.click('#stage-body .item[data-value="civic_caravan_masters"]');
  await expect(page.locator('#inspector .pick-reason')).toHaveText('Swap Calamitous Birth for a nomadic origin such as Voidfarers');
});

test('a civic row shows its drawbacks before the civic is added', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await expect(row(page, 'civic_entropy_drinkers').locator('.fx-drawbacks')).toContainText('Research Speed -10%');
  // A list of losses the game states in words, without a number.
  const terms = row(page, 'civic_feudal_realm').locator('.fx-drawbacks');
  for (const term of ['Expansion Prohibited', 'Do not join subject wars', 'Limited Diplomacy']) await expect(terms).toContainText(term);
});

test('the panel shows the civic just added', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await page.click('#stage-body .item[data-value="civic_anglers"]');
  await page.getByRole('button', { name: 'Add Entropy Drinkers' }).click();
  await expect(title(page)).toHaveText('Entropy Drinkers');
});

test('Origin opens on its first tile and returns to it after the pointer crosses others', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'origin');
  await expect(page.locator('#stage-body .origin-tile').first()).toHaveClass(/\bcurrent\b/);
  await expect(title(page)).toHaveText('Prosperous Unification');
  await tile(page, 'origin_lost_colony').hover();
  await expect(title(page)).toHaveText('Lost Colony');
  await page.locator('#inspector').hover();
  await expect(title(page)).toHaveText('Prosperous Unification');
});

test('a word that only a filter knows lists the civics of that filter', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await page.fill('#query', 'clerk');
  await expect(page.locator('#stage-body .empty-state')).toContainText('Raises Clerk jobs');
  await expect(page.locator('#stage-body .entry.civic').first()).toBeVisible();
});

test('a name in effect text has one icon', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await page.click('#stage-body .item[data-value="civic_anglers"]');
  const wet = 'img[src$="pc_continental.webp"]';
  await expect(page.locator(`#inspector ${wet}`).first()).toBeAttached();
  await expect(page.locator(`#inspector ${wet} + ${wet}`)).toHaveCount(0);
});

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
