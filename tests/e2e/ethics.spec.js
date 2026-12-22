import { test, expect } from '@playwright/test';
import { openPlanner, goTo } from './helpers.js';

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

test('the Ethics step drops the generic instruction and keeps one cost legend', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'ethics');
  await expect(page.locator('#stage-head .stage-hint')).toHaveCount(0);
  await expect(page.locator('.wheel-legend')).toHaveCount(1);
  await expect(page.locator('.wheel-legend')).toContainText('Inner ring 1 point, outer ring (Fanatic) 2 points, centre 4 points.');
});

test('an ethic node keeps its size on hover', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'ethics');
  const node = page.locator('.ethic-node[data-value="ethic_militarist"]');
  const before = await node.boundingBox();
  await node.hover();
  const after = await node.boundingBox();
  expect(after.width).toBeCloseTo(before.width, 1);
  expect(after.height).toBeCloseTo(before.height, 1);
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
