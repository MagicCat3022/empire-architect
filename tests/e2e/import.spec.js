import { test, expect } from '@playwright/test';
import { openPlanner } from './helpers.js';

const design = (name, fields = {}) => ({
  name, species: 'HUM', speciesName: 'Fixturian', traits: [], secondary: null,
  origin: 'origin_default', authority: 'auth_democratic', government: '',
  ethics: ['ethic_militarist', 'ethic_xenophile', 'ethic_materialist'], civics: ['civic_meritocracy'],
  planet: {name: 'Fixture Prime', class: 'pc_desert'},
  art: {portrait: 'api/art/portrait', flag: 'api/art/flag', room: 'api/art/room', globe: 'api/art/globe'},
  ...fields,
});
const PICTURE = '<svg xmlns="http://www.w3.org/2000/svg" width="8" height="8"><rect width="8" height="8"/></svg>';

// The game's designs file and its pictures are the platform here: the app reads them over the API.
async function importScreen(page, designs, {missing = []} = {}) {
  await page.route('**/api/designs', route => route.fulfill({json: {file: 'designs.txt', designs}}));
  await page.route('**/api/art/**', route => missing.some(kind => route.request().url().includes(`/api/art/${kind}`))
    ? route.fulfill({status: 404}) : route.fulfill({contentType: 'image/svg+xml', body: PICTURE}));
  await openPlanner(page);
  await page.click('.nav-import');
}

test('a card shows its empire and Enter opens it as the draft', async ({page}) => {
  await importScreen(page, [design('Newer Empire'), design('Older Empire', {origin: 'origin_mechanists'})]);
  await expect(page.locator('.design-card b')).toHaveText(['Newer Empire', 'Older Empire']);
  await expect(page.locator('.ov-name')).toHaveText('Newer Empire');

  await page.click('.design-card:has-text("Older Empire")');
  await expect(page.locator('.ov-name')).toHaveText('Older Empire');
  await page.route('**/api/design?name=Older%20Empire', route => route.fulfill({json: {build: {
    name: 'Older Empire', species: 'HUM', origin: 'origin_mechanists', authority: 'auth_democratic',
    ethics: ['ethic_militarist', 'ethic_xenophile', 'ethic_materialist'], civics: ['civic_meritocracy'], design: 'x',
  }}}));
  await page.keyboard.press('Enter');

  await expect(page.locator('#stage-head h2')).toHaveText('Review');
  await expect(page.locator('#name')).toHaveValue('Older Empire');
});

test('the government is the one the file states, else the planner\'s own', async ({page}) => {
  await importScreen(page, [design('Stated', {government: 'gov_theocratic_republic'}), design('Unstated')]);
  const government = page.locator('.ov-row[data-value^="gov_"]');
  await expect(government).toContainText('Theocratic Republic');

  // Without one in the file, the game's two equally weighted governments for this empire show.
  await page.click('.design-card:has-text("Unstated")');
  await expect(government).toContainText([/Military Commissariat|Rational Consensus/, /Military Commissariat|Rational Consensus/]);
});

test('a portrait the files cannot draw shows the flag in its place', async ({page}) => {
  await importScreen(page, [design('Faceless')], {missing: ['portrait']});

  await expect(page.locator('.stage-art .noart')).toContainText('No picture for this portrait');
  await expect(page.locator('.stage-art .noart img')).toHaveAttribute('src', 'api/art/flag');
  await expect(page.locator('.design-card .face.noface img')).toHaveAttribute('src', 'api/art/flag');
});
