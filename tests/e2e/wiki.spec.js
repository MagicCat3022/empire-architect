import { test, expect } from '@playwright/test';
import { openPlanner, goTo } from './helpers.js';

const view = page => page.locator('#wiki-view .wiki-view');
const title = page => view(page).locator('h1');
const row = (page, name) => view(page).locator('.wiki-row').filter({ has: page.getByRole('link', { name, exact: true }) });
const pressed = (page, facet, label) => view(page).getByRole('group', { name: facet }).getByRole('button', { name: label, exact: true });
const searchField = page => page.getByRole('combobox', { name: 'Search the encyclopedia' });
const history = (page, name) => page.locator('.wiki-strip').getByRole('button', { name });

async function pickCivic(page, name, id) {
  await page.fill('#query', name);
  await page.click(`#stage-body [data-action="toggle"][data-value="${id}"]`);
}

test('the Encyclopedia opens on Civics, then on the category viewed last', async ({ page }) => {
  const errors = await openPlanner(page);

  await goTo(page, 'wiki');
  await expect(page).toHaveURL(/#\/wiki\/civic$/);

  await page.locator('.wiki-rail').getByRole('link', { name: /^Buildings/ }).click();
  await goTo(page, 'species');
  await expect(page).not.toHaveURL(/#\/wiki/);
  await goTo(page, 'wiki');
  await expect(page).toHaveURL(/#\/wiki\/building$/);
  expect(errors).toEqual([]);
});

test('the two search fields say what they filter and search', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'wiki');
  await expect(view(page).locator('.wiki-filter input')).toHaveAttribute('placeholder', 'Filter civics');
  await expect(searchField(page)).toHaveAttribute('placeholder', 'Search all entries');

  await page.locator('.wiki-rail').getByRole('link', { name: /^Buildings/ }).click();
  await expect(view(page).locator('.wiki-filter input')).toHaveAttribute('placeholder', 'Filter buildings');
});

test('a Type filter narrows Civics, stays in the address and survives a reload', async ({ page }) => {
  const errors = await openPlanner(page);
  await goTo(page, 'wiki');
  await expect(row(page, 'Apostle Network')).toBeVisible();

  await pressed(page, 'Type', 'Corporate').click();
  await expect(row(page, 'Antiquarian Expertise')).toBeVisible();
  await expect(row(page, 'Apostle Network')).toHaveCount(0);
  await expect(page).toHaveURL(/#\/wiki\/civic\?type=corporate$/);

  await page.reload();
  await expect(pressed(page, 'Type', 'Corporate')).toHaveAttribute('aria-pressed', 'true');
  await expect(row(page, 'Antiquarian Expertise')).toBeVisible();
  await expect(row(page, 'Apostle Network')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('a table entry, a search result, Back and Forward lead to entry pages that reload by address', async ({ page }) => {
  const errors = await openPlanner(page);
  await goTo(page, 'wiki');

  await row(page, 'Agrarian Idyll').getByRole('link', { name: 'Agrarian Idyll' }).click();
  await expect(title(page)).toHaveText('Agrarian Idyll');

  await page.keyboard.press('/');
  await expect(searchField(page)).toBeFocused();
  await searchField(page).fill('technocrasy');
  await expect(page.getByRole('option', { name: /Technocracy/ }).first()).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(title(page)).toHaveText('Technocracy');

  await history(page, 'Back').click();
  await expect(title(page)).toHaveText('Agrarian Idyll');
  await history(page, 'Forward').click();
  await expect(title(page)).toHaveText('Technocracy');

  await page.reload();
  await expect(title(page)).toHaveText('Technocracy');
  await expect(page).toHaveURL(/#\/wiki\/civic\/civic_technocracy$/);
  expect(errors).toEqual([]);
});

test('a shared build link opens after the Encyclopedia has used the address', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const errors = await openPlanner(page);
  await goTo(page, 'ethics');
  await page.click('.ethic-node[data-value="ethic_materialist"]');
  await goTo(page, 'civics');
  await pickCivic(page, 'Technocracy', 'civic_technocracy');
  await page.click('#menu-btn');
  await page.getByRole('menuitem', { name: 'Copy link' }).click();
  const link = await page.evaluate(() => navigator.clipboard.readText());
  expect(link).toContain('#build=');

  await goTo(page, 'wiki');
  await expect(page).toHaveURL(/#\/wiki\/civic$/);
  await page.goto(link);
  await expect(page.locator('#stage-head h2')).toHaveText('Review');
  await expect(page.locator('#stage-body')).toContainText('Technocracy');
  await expect(page.locator('#wiki-view')).toBeHidden();
  expect(errors).toEqual([]);
});

// Every category page, one entry of each, a tradition tree and a search, as the player sees them.
// Each page's images must load.
async function readEncyclopedia(page) {
  const pages = {};
  const read = async (key, content = view(page)) => {
    const broken = await content.locator('img').evaluateAll(images => Promise.all(images.map(async image => {
      image.loading = 'eager';
      await image.decode().catch(() => {});
      return image.naturalWidth ? '' : image.getAttribute('src');
    })));
    expect(broken.filter(Boolean), `broken images on ${key}`).toEqual([]);
    pages[key] = await content.innerHTML();
  };

  await goTo(page, 'wiki');
  const rail = page.locator('.wiki-rail .wiki-link');
  await expect(rail).toHaveCount(15);
  const kinds = await rail.evaluateAll(links => links.map(link => link.dataset.kind));
  for (const kind of kinds) {
    // Traditions open as trees; the table lists their entries.
    for (const route of kind === 'tradition' ? [kind, `${kind}?view=table`] : [kind]) {
      await page.goto(`/#/wiki/${route}`);
      await expect(rail.and(page.locator('[aria-current="page"]'))).toHaveAttribute('data-kind', kind);
      await read(route);
    }
    const link = view(page).locator('.wiki-row .wiki-name a').first();
    const href = await link.getAttribute('href');
    const name = await link.innerText();
    await link.click();
    await expect(title(page)).toHaveText(name);
    await read(href);
  }
  pages.rail = await page.locator('.wiki-rail').innerHTML();

  await searchField(page).fill('unity');
  const results = page.getByRole('listbox', { name: 'Search results' });
  await expect(results).toBeVisible();
  await read('search', results);
  await page.keyboard.press('Escape');
  return pages;
}

test('editing the build in the Planner changes no Encyclopedia page', async ({ page }) => {
  test.slow();
  const errors = await openPlanner(page);
  const before = await readEncyclopedia(page);

  await goTo(page, 'species');
  await page.click('[data-action="pick-species"][data-value="MACHINE"]');
  await goTo(page, 'origin');
  await page.click('#stage-body [data-action="toggle"][data-value="origin_great_mosaic"]');
  await goTo(page, 'ethics');
  for (const id of ['ethic_fanatic_spiritualist', 'ethic_authoritarian', 'ethic_socialism']) {
    await page.click(`.ethic-node[data-value="${id}"]`);
  }
  await page.click('.authority-tile[data-value="auth_oligarchic"]');
  await goTo(page, 'civics');
  await pickCivic(page, 'Superstitious Beliefs', 'civic_superstitious_beliefs');
  await pickCivic(page, 'Divine Council', 'civic_divine_council');
  await goTo(page, 'planet');
  await page.locator('#stage-body [data-action="planet-add"]').click();
  await page.locator('#modal [data-action="planet-pick"]').first().click();
  await page.click('#stage-body [data-action="planet-buildings"]');
  await page.locator('#modal [data-action="planet-build"]').first().click();

  const after = await readEncyclopedia(page);
  expect(Object.keys(after)).toEqual(Object.keys(before));
  for (const key of Object.keys(before)) expect(after[key], key).toBe(before[key]);
  expect(errors).toEqual([]);
});
