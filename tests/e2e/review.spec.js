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

test('the bonuses of an origin that run out are listed under their years, without the flavour text', async ({ page }) => {
  await review(page, vaskari);
  const origin = page.locator('.rv-effects');
  await expect(origin).toContainText(/for the first 20 years:\s*Happiness: \+15%/);
  await expect(origin).not.toContainText('Since Unification Day');
});
