const { test, expect } = require('@playwright/test');
const { openPlanner, goTo } = require('./helpers');

test('the wheel names each ethic for assistive tech and marks the selected ones', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'ethics');
  await expect(page.locator('.wheel-card')).toBeVisible();

  await expect(page.locator('.wheel-names')).toHaveCount(0);
  await expect(page.locator('.ethic-node[data-value="ethic_fanatic_spiritualist"]'))
    .toHaveAttribute('aria-label', 'Fanatic Spiritualist — 2 ethic points');

  await page.click('.ethic-node[data-value="ethic_fanatic_spiritualist"]');
  await page.click('.ethic-node[data-value="ethic_authoritarian"]');

  const selected = page.locator('.ethic-node.is-selected');
  await expect(selected).toHaveCount(2);
  await expect(selected.first()).toHaveAttribute('aria-pressed', 'true');
});

test('the left panel does not list unspent ethic points as a to-do', async ({ page }) => {
  await openPlanner(page);
  await expect(page.locator('#build')).toContainText('Ethics');
  await expect(page.locator('#build')).not.toContainText('To do');
});

test('the Ethics step states the points to spend only in the counter', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'ethics');
  await expect(page.locator('.wheel-points')).toContainText('0 of 5 points');
  await expect(page.locator('#stage-head')).not.toContainText('Spend');
  await expect(page.locator('#stage-body')).not.toContainText('Spend');
});
