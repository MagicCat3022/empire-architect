import { test, expect } from '@playwright/test';
import { openPlanner, goTo } from './helpers.js';

const FORGE = {
  name: 'Forge', species: 'MAM', ethics: ['ethic_fanatic_materialist', 'ethic_egalitarian'], authority: 'auth_democratic',
  origin: 'origin_mechanists', civics: ['civic_meritocracy'], traits: ['trait_intelligent'],
  jobs: {}, buildings: {}, technologies: [], traditions: [], climate: 'wet', disabled: [], design: '',
};

// Opens Compare with Forge as the open empire, changed as `open` says, and one saved empire that
// differs from Forge as `changes` says.
async function compareWith(page, changes, open = {}) {
  await openPlanner(page);
  await page.evaluate(state => localStorage.setItem('eac.planner.1', JSON.stringify(state)),
    { build: { ...FORGE, ...open }, saved: [{ ...FORGE, name: 'Rival', savedId: 'rival', ...changes }] });
  await page.reload();
  await goTo(page, 'compare');
}

// The trait values are the game's and the mod's trait scripts.
test('Compare puts the one trait two empires differ in first, with what each does', async ({ page }) => {
  await compareWith(page, { traits: ['trait_thrifty'] });

  const rows = page.locator('.compare-row');
  await expect(rows).toHaveCount(1);
  await expect(rows).toHaveAccessibleName('Traits');
  await expect(rows).toContainText(/Intelligent.*\+10%.*Researcher.*Thrifty.*\+25%.*Trader/s);
  await expect(page.locator('#stage-body .compare-view > *').first()).toHaveClass('compare-diff');
});

test('Compare shows what both origins do when the origins differ', async ({ page }) => {
  await compareWith(page, { origin: 'origin_great_mosaic' });

  const origin = page.getByRole('region', { name: 'Origin' });
  await expect(origin).toContainText(/Mechanist.*Pop Assembly.*\+15%.*Great Mosaic/s);
  await expect(origin.getByText('Ethics Attraction')).toBeVisible();
  // Great Mosaic's swap modifier counts with its plain one.
  await expect(page.getByRole('row', { name: /Ethics Attraction.*\+1.*Great Mosaic.*\+1/ })).toBeVisible();
});

test('Compare says that two empires with the same picks are the same', async ({ page }) => {
  await compareWith(page, {});

  await expect(page.getByText('These two empires are the same.')).toBeVisible();
  await expect(page.locator('.compare-row, .compare-table:visible')).toHaveCount(0);
});

// The buildings are the Mechanist's starting ones, as Planet adds them. With an automatic species
// class the planner cannot check that Mechanist's species is no machine.
test('Compare lists only real conflicts under Conflicts', async ({ page }) => {
  await compareWith(page, { civics: ['civic_hive_natural_design'] }, {
    species: '', traits: [], buildings: { building_capital: 1, building_robot_assembly_plant: 1 },
  });

  const conflicts = page.getByRole('region', { name: 'Conflicts' });
  await expect(conflicts).toContainText(/Valid.*1 conflict/s);
  await expect(conflicts).not.toContainText(/to verify|Robot Assembly/);
});

// Social Concord's Unity bonus holds only at peace, which the planner cannot know.
test('Compare lists a conditional modifier apart from the empire modifiers', async ({ page }) => {
  await compareWith(page, { civics: ['civic_meritocracy', 'civic_social_concord'] });

  await expect(page.getByRole('region', { name: 'Conditional modifiers' })).toContainText(/Social Concord.*Unity.*\+10%/s);
  await expect(page.getByRole('row', { name: /Upkeep.*Social Concord/ })).toBeVisible();
  await expect(page.getByRole('row', { name: /Influence.*Social Concord/ })).toHaveCount(0);
});

test('Compare tells apart two empires whose homeworlds differ only in planet class', async ({ page }) => {
  await compareWith(page, { planet: 'pc_ocean' });

  await expect(page.getByRole('region', { name: 'Homeworld' })).toContainText(/Continental World.*Ocean World/s);
});
