import { test, expect } from '@playwright/test';
import { openPlanner, goTo } from './helpers.js';

async function review(page, build) {
  await openPlanner(page);
  await page.evaluate(saved => localStorage.setItem('eac.planner.1', JSON.stringify({saved: [], build: saved})), {
    name: 'Vaskari', species: 'AVI', ethics: [], authority: '', origin: '', civics: [], traits: [], jobs: {},
    buildings: {}, technologies: [], traditions: [], months: 12, climate: 'wet', resort: false, disabled: [], design: '',
    ...build,
  });
  await page.reload();
  await expect(page.locator('#nav')).toBeVisible();
  await goTo(page, 'review');
}

// docs/design/planner-screens/results.md: the mock empire.
const vaskari = {
  ethics: ['ethic_fanatic_spiritualist', 'ethic_pacifist'], authority: 'auth_oligarchic', origin: 'origin_default',
  civics: ['civic_divine_council', 'civic_hyperspace_specialty', 'civic_byzantine_bureaucracy'],
};

test('Review of an empty build offers the next step and names no government', async ({ page }) => {
  await review(page, {});
  await expect(page.locator('#stage-body')).toContainText('No empire to review yet');
  await expect(page.locator('#stage-head')).not.toContainText('Tribunal');
  await expect(page.locator('#stage-body').getByRole('button', { name: 'Choose an origin' })).toBeVisible();
});

test('a result opens to one line per pick in the order the game applies them', async ({ page }) => {
  await review(page, vaskari);
  await page.click('[data-action="review-tab"][data-value="effects"]');
  await page.getByRole('button', { name: 'Show how Priest: Unity adds up' }).click();
  const lines = page.locator('.rv-breakdown li');
  await expect(lines).toHaveText([/Bureaucrat without your picks\s*3$/, /Complex Bureaucracy\s*\+0\.5\s*3\.5$/,
    /Divine Council\s*\+1\s*4\.5$/, /Fanatic Spiritualist\s*\+20%\s*5\.4$/, /You get\s*5\.4$/]);
});

test('the filter by pick keeps only what that pick touches, with its own share', async ({ page }) => {
  await review(page, vaskari);
  await page.click('[data-action="review-tab"][data-value="effects"]');
  await page.locator('.rv-filter button', { hasText: 'Divine Council' }).click();
  await expect(page.locator('.rv-rows > li', { hasText: 'Priest: Unity' }).first()).toContainText('+1');
  await expect(page.locator('.rv-rows > li', { hasText: 'Empire Size from' })).toHaveCount(0);
});

test('a single free ethic point is offered as one', async ({ page }) => {
  await review(page, {...vaskari, ethics: ['ethic_fanatic_spiritualist', 'ethic_pacifist', 'ethic_authoritarian'], civics: []});
  await expect(page.locator('.rv-checks')).toContainText('1 ethic point is free');
  await expect(page.locator('.rv-checks').getByRole('button')).toHaveText('Spend it');
});

test('a missing choice in a failed check opens its step with that entry in the inspector', async ({ page }) => {
  await review(page, {...vaskari, ethics: ['ethic_fanatic_materialist', 'ethic_egalitarian'], authority: 'auth_democratic', civics: ['civic_warrior_culture']});
  const check = page.locator('.rv-checks');
  await expect(check).toContainText('Warrior Culture requires');
  await check.getByRole('button', { name: 'Militarist', exact: true }).click();
  await expect(page.locator('body')).toHaveAttribute('data-view', 'ethics');
  await expect(page.locator('#inspector .dossier-header h2')).toHaveText('Militarist');
  await expect(page.locator('.ethic-node[data-value="ethic_militarist"]')).toHaveAttribute('aria-pressed', 'false');
});

test('the bonuses of an origin that run out are listed under their years, without the flavour text', async ({ page }) => {
  await review(page, vaskari);
  const origin = page.locator('.rv-effects');
  await expect(origin).toContainText(/for the first 20 years:\s*Happiness: \+15%/);
  await expect(origin).not.toContainText('Since Unification Day');
});

const swarm = {
  species: 'ART', ethics: ['ethic_gestalt_consciousness'], authority: 'auth_hive_mind', origin: 'origin_default',
  civics: ['civic_hive_devouring_swarm', 'civic_hive_one_mind'],
};

test('Held back says what a civic forbids in the game’s words', async ({ page }) => {
  await review(page, swarm);
  const held = page.locator('.rv-held');
  await expect(held).toContainText('Cannot engage in Diplomacy with other empires!');
  await expect(held).toContainText(/Cannot access the\s+Galactic Market/);
});

// Text boxes of the right column that lie on one another, whether drawn or scrolled out of view.
const overlaps = page => page.locator('.rv-verdict').evaluate(column => {
  const boxes = [];
  const walker = document.createTreeWalker(column, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.textContent.trim()) continue;
    const range = document.createRange();
    range.selectNodeContents(node);
    for (const box of range.getClientRects()) boxes.push({node, box, text: node.textContent.trim().slice(0, 30)});
  }
  return boxes.flatMap((a, i) => boxes.slice(i + 1).filter(b => a.node !== b.node
    && a.box.left < b.box.right - 2 && b.box.left < a.box.right - 2
    && a.box.top < b.box.bottom - 4 && b.box.top < a.box.bottom - 4).map(b => `${a.text} / ${b.text}`));
});

test('the right column scrolls as one, Good at keeps four rows and no text lies on other text', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await review(page, {
    ethics: ['ethic_materialist', 'ethic_egalitarian', 'ethic_xenophile'], authority: 'auth_democratic',
    origin: 'origin_broken_shackles', civics: ['civic_environmentalist', 'civic_idealistic_foundation', 'civic_beacon_of_liberty'],
  });
  const rows = page.locator('.rv-good li');
  await expect(rows.nth(3)).toBeVisible();
  await expect(rows.nth(4)).toBeHidden();
  expect(await overlaps(page)).toEqual([]);
  await page.locator('.rv-good').getByRole('button', { name: /^Show \d+ more$/ }).click();
  await expect(rows.last()).toBeVisible();
  expect(await overlaps(page)).toEqual([]);
});

test('a closed policy option is named with its policy', async ({ page }) => {
  await review(page, swarm);
  await expect(page.locator('.rv-held')).toContainText('Diplomatic Stance: Cooperative');
});

// common/governments/civics: Remnants sets starting_colony = pc_relic.
test('the homeworld is the world the empire starts on', async ({ page }) => {
  await review(page, { ...vaskari, origin: 'origin_remnants' });
  await expect(page.locator('.rv-world')).toContainText('Relic World');
});
