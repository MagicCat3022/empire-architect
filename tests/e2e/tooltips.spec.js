const { test, expect } = require('@playwright/test');
const { openPlanner, goTo } = require('./helpers');

test('clicking a tile closes its locked tip', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');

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

test('wheel and authority tips show the lock bar, grow it and lock like every other tip', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'ethics');

  const tip = page.locator('.game-tip');
  // The bar is the tip's ::before; two samples a few frames apart show it growing.
  const barGrowth = () => tip.evaluate(async el => {
    const scale = () => new DOMMatrix(getComputedStyle(el, '::before').transform).a;
    const early = scale();
    for (let frame = 0; frame < 4; frame++) await new Promise(requestAnimationFrame);
    return {early, later: scale()};
  });
  const checkLock = async anchor => {
    await anchor.hover();
    await expect(tip).toHaveCount(1);
    await expect(tip).not.toHaveClass(/is-locked/);
    const {early, later} = await barGrowth();
    expect(early).toBeLessThan(later);
    expect(later).toBeLessThan(1);
    await expect(tip).toHaveClass(/is-locked/);
    await expect(tip.locator('.tip-lock title')).toHaveText('Locked');
    await page.locator('.brand-title').hover();
    await expect(tip).toHaveCount(0);
  };

  await checkLock(page.locator('.ethic-node[data-value="ethic_egalitarian"]'));
  await checkLock(page.locator('.authority-tile[data-value="auth_dictatorial"]'));
});
