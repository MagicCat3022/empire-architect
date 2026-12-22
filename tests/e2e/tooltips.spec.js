import { test, expect } from '@playwright/test';
import { openPlanner, goTo } from './helpers.js';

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

test('the lock bar is 3px amber and the padlock turns amber when locked', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'ethics');

  const tip = page.locator('.game-tip');
  const anchor = page.locator('.ethic-node[data-value="ethic_egalitarian"]');
  await anchor.hover();
  await expect(tip).toHaveCount(1);
  const bar = await tip.evaluate(el => {
    const style = getComputedStyle(el, '::before');
    return {height: style.height, background: style.backgroundColor};
  });
  expect(bar).toEqual({height: '3px', background: 'rgb(255, 203, 118)'});
  await expect(tip).toHaveClass(/is-locked/);
  expect(await tip.locator('.tip-lock').evaluate(el => getComputedStyle(el).stroke)).toBe('rgb(255, 203, 118)');
});

test('under reduced motion the lock bar is hidden until the padlock closes', async ({ page }) => {
  await page.emulateMedia({reducedMotion: 'reduce'});
  await openPlanner(page);
  await goTo(page, 'ethics');

  const tip = page.locator('.game-tip');
  await page.locator('.ethic-node[data-value="ethic_egalitarian"]').hover();
  await expect(tip).toHaveCount(1);
  const bar = () => tip.evaluate(el => {
    const style = getComputedStyle(el, '::before');
    return {visibility: style.visibility, animations: el.getAnimations({subtree: true}).length};
  });
  await expect(tip).not.toHaveClass(/is-locked/);
  expect(await bar()).toEqual({visibility: 'hidden', animations: 0});
  await expect(tip).toHaveClass(/is-locked/);
  expect(await bar()).toEqual({visibility: 'visible', animations: 0});
});

test('wheel and authority tips show the lock bar, grow it and lock like every other tip', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'ethics');

  const tip = page.locator('.game-tip');
  // The bar is the tip's ::before. Seeking its animation reads the growth at fixed points, whatever the frame rate.
  const barGrowth = () => tip.evaluate(el => {
    const bar = el.getAnimations({subtree: true}).find(animation => animation.animationName === 'tip-lock');
    const now = bar.currentTime, {duration} = bar.effect.getTiming();
    const scaleAt = part => {
      bar.currentTime = duration * part;
      return new DOMMatrix(getComputedStyle(el, '::before').transform).a;
    };
    const growth = {early: scaleAt(.25), later: scaleAt(.75)};
    bar.currentTime = now;
    return growth;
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
