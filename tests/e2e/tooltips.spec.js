const { test, expect } = require('@playwright/test');
const { openPlanner, goTo } = require('./helpers');

test('clicking a tile closes its locked tip', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'wiki');

  const tile = page.locator('#stage-body [data-action="focus"]').first();
  const tip = page.locator('.game-tip');
  await tile.hover();
  await expect(tip).toHaveCount(1);
  await expect(tip).toHaveClass(/is-locked/);

  await tile.click();
  await expect(tip).toHaveCount(0);
  await expect(page.locator('#inspector .dossier-header h2')).toBeVisible();
});

test('no tip opens for the entry the inspector already shows', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'ethics');

  const shown = page.locator('.ethic-node[data-value="ethic_egalitarian"]');
  await shown.click();
  await expect(page.locator('#inspector .dossier-header h2')).toHaveText('Libertarian');

  await page.mouse.move(10, 10);
  await shown.hover();
  await page.waitForTimeout(700);
  await expect(page.locator('.game-tip')).toHaveCount(0);

  await page.locator('.ethic-node[data-value="ethic_militarist"]').hover();
  await expect(page.locator('.game-tip')).toHaveCount(1);
});

test('wheel and authority tips preview only and close when the pointer leaves', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'ethics');

  const tip = page.locator('.game-tip');
  const checkPreview = async anchor => {
    await anchor.hover();
    await expect(tip).toHaveCount(1);
    await expect(tip).toHaveClass(/is-preview/);
    await page.waitForTimeout(800);
    await expect(tip).not.toHaveClass(/is-locked/);
    await expect(tip.locator('.tip-lock title')).toHaveText('Press Shift to lock');
    await page.locator('.brand-title').hover();
    await expect(tip).toHaveCount(0);
  };

  await checkPreview(page.locator('.ethic-node[data-value="ethic_egalitarian"]'));
  await checkPreview(page.locator('.authority-tile[data-value="auth_dictatorial"]'));
});
