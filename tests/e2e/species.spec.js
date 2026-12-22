import { test, expect } from '@playwright/test';
import { openPlanner } from './helpers.js';

const openWithAquaticTrait = async page => {
  await openPlanner(page);
  await page.evaluate(() => {
    localStorage.setItem('eac.planner.1', JSON.stringify({saved: [], build: {
      name: 'Aquatic', species: 'AQUATIC', traits: ['trait_aquatic'], ethics: [], authority: '', origin: '', civics: [],
      technologies: [], traditions: [], buildings: {}, jobs: {}, months: 12,
    }}));
  });
  await page.reload();
  return page.locator('[data-trait-row="trait_aquatic"]');
};

// Flat World sets starting_colony = pc_flat_world and habitability_preference = pc_continental.
// Remnants sets starting_colony = pc_relic and leaves the preference to the player.
for (const [origin, world] of [['origin_flat_world', 'Flat World'], ['origin_remnants', 'Relic World']])
  test(`the homeworld is the ${world} that ${origin} starts the empire on`, async ({ page }) => {
    await openPlanner(page);
    await page.evaluate(id => localStorage.setItem('eac.planner.1', JSON.stringify({saved: [], build: {
      name: 'World', species: 'MAM', traits: [], ethics: [], authority: '', origin: id, civics: [],
      technologies: [], traditions: [], buildings: {}, jobs: {}, months: 12,
    }})), origin);
    await page.reload();
    await expect(page.locator('.species-home b')).toHaveText(world);
    await expect(page.locator('.species-set')).toContainText('Habitability preference: Continental World.');
  });

test('a trait row shows its drawbacks, however long its benefits are', async ({ page }) => {
  await page.setViewportSize({width: 1280, height: 800});
  const row = await openWithAquaticTrait(page);
  await expect(row).toBeVisible();
  // Aquatic costs housing and habitability on worlds that are not Wet.
  const outside = await row.locator('.trait-effects').evaluate(effects => {
    const box = effects.getBoundingClientRect();
    const drawbacks = [...effects.querySelectorAll('b.bad')];
    return {drawbacks: drawbacks.map(b => b.textContent), hidden: drawbacks.filter(b => {
      const rect = b.getBoundingClientRect(), clip = b.closest('.fx-good')?.getBoundingClientRect() || box;
      return !rect.height || rect.bottom > Math.min(box.bottom, clip.bottom) + 2;
    }).length};
  });
  expect(outside.drawbacks).toEqual(['+30%', '-20%']);
  expect(outside.hidden).toBe(0);
});

test('a highlighted word in a trait has one picture', async ({ page }) => {
  const row = await openWithAquaticTrait(page);
  await expect(row.locator('.term-highlight', {hasText: 'Wet'}).first().locator('img')).toHaveCount(1);
});

test('the trait search finds the trait that helps the produce of a job, and a misspelt name', async ({ page }) => {
  await openWithAquaticTrait(page);
  await page.fill('#trait-query', 'unity');
  await expect(page.locator('[data-trait-row="trait_traditional"]')).toBeVisible();
  await expect(page.locator('[data-trait-row="trait_industrious"]')).toHaveCount(0);
  await page.fill('#trait-query', 'inteligent');
  await expect(page.locator('[data-trait-row="trait_intelligent"]')).toBeVisible();
});

test('Automatic puts the trait prompt beside the Traits title and shows six portrait columns', async ({ page }) => {
  await openPlanner(page);
  await expect(page.locator('.species-budget .empty-state')).toHaveText('Choose a class to edit traits');
  const columns = await page.locator('.species-classes').evaluate(grid => getComputedStyle(grid).gridTemplateColumns.split(' ').length);
  expect(columns).toBe(6);
});

test('a new empire starts with an empty trait search', async ({ page }) => {
  await openWithAquaticTrait(page);
  await page.fill('#trait-query', 'unity');
  await page.click('#menu-btn');
  await page.click('[data-action="new"]');
  await page.getByRole('button', {name: 'Discard draft'}).click();
  await page.click('.species-class[data-value="HUM"]');
  await expect(page.locator('#trait-query')).toHaveValue('');
});
