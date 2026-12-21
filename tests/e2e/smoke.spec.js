const { test, expect } = require('@playwright/test');
const { openPlanner, nextStep } = require('./helpers');

test('the User machine reference build reaches a clean Review', async ({ page }) => {
  const errors = await openPlanner(page);

  await page.click('[data-action="pick-species"][data-value="MACHINE"]');
  await nextStep(page);
  await expect(page.locator('#stage-head h2')).toHaveText('Origin');

  await page.click('#stage-body [data-action="toggle"][data-value="origin_great_mosaic"]');
  await nextStep(page);
  await expect(page.locator('#stage-head h2')).toHaveText('Ethics & authority');

  for (const id of ['ethic_fanatic_spiritualist', 'ethic_authoritarian', 'ethic_socialism']) {
    await page.click(`.ethic-node[data-value="${id}"]`);
  }
  await page.click('.authority-tile[data-value="auth_oligarchic"]');
  await expect(page.locator('#nav [data-value="ethics"] .nav-state')).toHaveText('Done');

  await nextStep(page);
  await expect(page.locator('#stage-head h2')).toHaveText('Civics');

  const civics = [
    ['Superstitious Beliefs', 'civic_superstitious_beliefs'],
    ['Divine Council', 'civic_divine_council'],
    ['Harmonious Hierarchy', 'civic_harmonious_hierarchy'],
    ['Machine Spirit', 'civic_machine_cult_machine'],
  ];
  for (const [name, id] of civics) {
    await page.fill('#query', name);
    await page.click(`#stage-body [data-action="toggle"][data-value="${id}"]`);
  }

  await nextStep(page);
  await expect(page.locator('#stage-head h2')).toHaveText('Review');
  const status = page.locator('.review-status');
  await expect(status).toBeVisible();
  await expect(status).toContainText('No conflicts.');
  expect(errors).toEqual([]);
});
