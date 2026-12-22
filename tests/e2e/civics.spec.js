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
  await page.fill('#query', 'physicist');
  await expect(page.locator('#stage-body .empty-state')).toContainText('These affect Physicist');
  await expect(page.locator('#stage-body .entry.civic').first()).toBeVisible();
});

test('a filter offered while typing narrows the list and says why first', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await page.fill('#query', 'politician');
  await page.getByRole('button', { name: 'Politician adds' }).click();
  await expect(row(page, 'civic_evangelism').locator('.pick-effects > :first-child')).toContainText('Politician: adds Politician jobs through');
  await expect(row(page, 'civic_bureaucracy')).toHaveCount(0);

  await page.click('.pick-verb[data-value="job:Politician"]');
  await page.getByRole('menuitem', { name: 'boosts' }).click();
  // Enlightened Bureaucracy only improves them, and its own line says how.
  await expect(row(page, 'civic_bureaucracy').locator('.fx').first()).toContainText('change Politicians into Thinkers');
});

test('a row names the job the empire gets and lets its own line answer the filter', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  // The civic's Capital Buildings give Nobles in place of Politicians.
  await page.fill('#query', 'add politician');
  await expect(row(page, 'civic_aristocratic_elite').locator('.fx-why')).toContainText('Adds Noble jobs, which replace Politician, through Noble Estates');
  await page.fill('#query', 'boost politician');
  const trickery = row(page, 'civic_shadow_council');
  await expect(trickery.locator('.fx').first()).toContainText('Stability per 100 Politicians +2');
  await expect(trickery.locator('.fx').first().locator('mark').first()).toBeVisible();
  await expect(trickery.locator('.fx-why')).toHaveCount(0);
});

test('a picked civic that still needs an ethic shows the need first and keeps every drawback', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await row(page, 'civic_technocracy').getByRole('button', { name: 'Add Technocracy' }).click();
  const effects = row(page, 'civic_technocracy').locator('.pick-effects');
  await expect(effects.locator(':scope > :first-child')).toHaveClass(/fx bad/);
  await expect(effects.locator(':scope > :first-child')).toContainText('Needs Materialist or Fanatic Materialist');
  await expect(effects.locator('.fx-drawbacks')).toContainText('Official Capacity -1');
});

test('job adds lists groups with a civic that adds the job itself before groups of replacements', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await page.fill('#query', 'add politician');
  await expect(row(page, 'civic_warrior_culture')).toBeVisible();
  const ids = await page.locator('#stage-body .entry .item').evaluateAll(items => items.map(item => item.dataset.value));
  // Military Academy employs Politicians. Citadel of Faith turns them into High Priests.
  expect(ids.indexOf('civic_warrior_culture')).toBeLessThan(ids.indexOf('civic_divine_council'));
});

test('job adds leads a group with civics that add the job itself and names the job a swap replaces', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'ethics');
  for (const ethic of ['ethic_materialist', 'ethic_militarist', 'ethic_egalitarian']) {
    await page.click(`.ethic-node[data-value="${ethic}"]`);
  }
  await page.click('.authority-tile[data-value="auth_democratic"]');
  await goTo(page, 'civics');
  await page.fill('#query', 'politician');
  await page.getByRole('button', { name: 'Politician adds' }).click();
  const available = page.locator('#stage-body .pick-list').first().locator('.entry.civic .item');
  await expect(available.first()).toHaveAttribute('data-value', 'civic_warrior_culture');
  const ids = await available.evaluateAll(items => items.map(item => item.dataset.value));
  expect(ids.indexOf('civic_warrior_culture')).toBeLessThan(ids.indexOf('civic_aristocratic_elite'));
  const why = row(page, 'civic_aristocratic_elite').locator('.fx-why');
  await expect(why).toContainText('Adds Noble jobs, which replace Politician, through Noble Estates');
  await expect(why.locator('img[src$="job_noble.webp"]').first()).toBeAttached();
  await expect(why.locator('img[src$="job_politician.webp"]').first()).toBeAttached();
  await expect(why.locator('img[src$="building_palace.webp"]').first()).toBeAttached();
});

test('a typed verb and name list what does that, and Enter keeps it as a filter', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await page.fill('#query', 'lowers unity');
  await expect(page.locator('#suggest button').first()).toHaveAccessibleName('Unity lowers');
  await expect(row(page, 'civic_merchant_guilds').locator('.fx-why')).toContainText('less from Mogul jobs');
  await page.press('#query', 'Enter');
  await expect(page.locator('#query')).toHaveValue('');
  // Galactic Curators says it in a drawback line, which leads its row.
  await expect(row(page, 'civic_galactic_curators').locator('.pick-effects > :first-child')).toContainText('Unity from Jobs -10%');
});

test('a category menu takes a misspelt name by keyboard and Escape leaves it', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  const jobs = page.locator('.pick-category[data-value="jobs"]');
  await jobs.click();
  await page.keyboard.type('politican');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: 'Remove the filter Politician affects' })).toBeVisible();

  await jobs.click();
  await page.keyboard.press('Escape');
  await expect(page.locator('#pick-menu')).toBeHidden();
  await expect(jobs).toBeFocused();
});

test('Possible keeps what more picks unlock and drops what two free points cannot reach', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'ethics');
  for (const ethic of ['ethic_fanatic_materialist', 'ethic_militarist', 'ethic_xenophile']) {
    await page.click(`.ethic-node[data-value="${ethic}"]`);
  }
  await goTo(page, 'civics');
  await page.click('[data-action="show"][data-value="reach"]');
  // Mining League needs Fanatic Industrialist, two points; Imperial Cult needs a Spiritualist.
  await expect(row(page, 'civic_mining_guilds')).toHaveCount(0);
  await expect(row(page, 'civic_imperial_cult')).toHaveCount(0);
  await expect(row(page, 'civic_augmentation_bazaars')).toBeVisible();

  await goTo(page, 'ethics');
  await page.click('.ethic-node[data-value="ethic_xenophile"]');
  await goTo(page, 'civics');
  await expect(row(page, 'civic_mining_guilds')).toBeVisible();
});

test('with every slot used neither Possible nor Available lists a civic', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  const add = page.locator('#stage-body .entry:not(.is-chosen) .pick');
  while (await add.count()) await add.first().click();
  const others = page.locator('#stage-body .entry.civic:not(.is-chosen)');
  for (const show of ['reach', 'now']) {
    await page.click(`[data-action="show"][data-value="${show}"]`);
    await expect(others).toHaveCount(0);
    await expect(page.locator('#stage-body')).toContainText('slots are used');
    await page.click('.pick-category[data-value="jobs"]');
    await expect(page.locator('#pick-menu [role="menuitem"]')).toHaveCount(0);
    await page.keyboard.press('Escape');
  }
  await page.locator('#stage-body .entry.is-chosen .pick').first().click();
  await expect(others.first()).toBeVisible();
});

test('nothing open right now offers the civics that need another pick', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await page.click('[data-action="show"][data-value="now"]');
  await page.fill('#query', 'augmentation bazaars');
  await expect(row(page, 'civic_augmentation_bazaars')).toHaveCount(0);
  await page.getByRole('button', { name: 'Show them' }).click();
  await expect(row(page, 'civic_augmentation_bazaars')).toBeVisible();
});

test('hiding an empire type leaves out the civics only it can take, until the empire is of that type', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await page.click('[data-action="empire-type"][data-value="hive"]');
  await page.click('[data-action="empire-type"][data-value="corporate"]');
  await expect(row(page, 'civic_hive_devouring_swarm')).toHaveCount(0);
  await expect(row(page, 'civic_brand_loyalty')).toHaveCount(0);
  await expect(row(page, 'civic_machine_servitor')).toHaveCount(1);
  // Regular empires and megacorps can both take Police State.
  await expect(row(page, 'civic_police_state')).toHaveCount(1);
  await page.reload();
  await page.fill('#query', 'devouring swarm');
  await expect(row(page, 'civic_hive_devouring_swarm')).toHaveCount(0);
  await page.fill('#query', '');
  await goTo(page, 'ethics');
  await page.click('[data-action="wheel-authority"][data-value="auth_hive_mind"]');
  await goTo(page, 'civics');
  await expect(row(page, 'civic_hive_devouring_swarm')).toHaveCount(1);
});

test('a filter on Origin says why on each tile', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'origin');
  // No origin has job data, so a Jobs menu would open empty.
  await expect(page.locator('.pick-category[data-value="jobs"]')).toHaveCount(0);
  await page.click('.pick-category[data-value="resources"]');
  await page.keyboard.type('food');
  await page.keyboard.press('Enter');
  // Tree of Life adds 500 Food to the price of a Colony Ship.
  await expect(page.locator('#stage-body .origin-tile:has([data-value="origin_tree_of_life"])')).toContainText('more Colony Ship Food Build Cost');
});

test('a name in effect text has one icon', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await page.click('#stage-body .item[data-value="civic_anglers"]');
  const wet = 'img[src$="pc_continental.webp"]';
  await expect(page.locator(`#inspector ${wet}`).first()).toBeAttached();
  await expect(page.locator(`#inspector ${wet} + ${wet}`)).toHaveCount(0);
});

test('Available lists a civic once the empire may take it', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await page.click('[data-action="show"][data-value="now"]');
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
  await expect(page.getByRole('button', { name: 'Remove the filter Unity affects' })).toBeVisible();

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

test('a civic picked before its ethic says what it needs on every step until the ethic is picked', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await row(page, 'civic_exalted_priesthood').getByRole('button', { name: 'Add Theocracy' }).click();
  await expect(row(page, 'civic_exalted_priesthood')).toContainText('Needs Spiritualist');
  await expect(page.locator('#nav [data-value="ethics"]')).toContainText('Needed by 1 pick');

  await goTo(page, 'ethics');
  await expect(page.locator('#build .report-box')).toContainText('Still needed');
  await expect(page.locator('#build .report-box')).toContainText('Theocracy');
  const spiritualist = page.locator('.ethic-node[data-value="ethic_spiritualist"]');
  await expect(spiritualist).toHaveAccessibleName(/Needed by Theocracy/);
  await spiritualist.click();
  await expect(page.locator('#build .report-box')).toHaveCount(0);
  await expect(page.locator('.is-needed')).toHaveCount(0);
});

test('a civic whose ethic opposes what a pick still needs has no way to add it', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  const add = row(page, 'civic_technocracy').getByRole('button', { name: 'Add Technocracy' });
  await expect(add).toBeVisible();
  await row(page, 'civic_exalted_priesthood').getByRole('button', { name: 'Add Theocracy' }).click();
  await expect(add).toHaveCount(0);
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
