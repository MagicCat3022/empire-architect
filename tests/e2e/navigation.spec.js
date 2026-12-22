import { test, expect } from '@playwright/test';
import { openPlanner, goTo, nextStep } from './helpers.js';

test('Next and Back move focus to the new step heading', async ({ page }) => {
  await openPlanner(page);

  await nextStep(page);
  await expect(page.locator('#stage-head h2')).toHaveText('Origin');
  await expect(page.locator('#stage-head h2')).toBeFocused();

  await page.locator('#stage-foot [data-action="go"]').first().click();
  await expect(page.locator('.species-title')).toHaveText('Traits');
  await expect(page.locator('.species-title')).toBeFocused();
});

test('the Species step shows Automatic with the neutral open circle while no class is chosen', async ({ page }) => {
  await openPlanner(page);
  const state = page.locator('#nav [data-value="species"] .nav-state');
  await expect(state).toHaveText('Automatic');
  await expect(state.locator('.nav-dot')).toHaveCount(1);
  await expect(state.locator('.condition-mark')).toHaveCount(0);
});

test('the update banner of the desktop app covers no Next or Back button', async ({ page }) => {
  // The desktop app injects this object; its update check reports a newer version.
  await page.addInitScript(() => {
    window.__TAURI__ = {core: {invoke: async command => command === 'check_update' ? {available: true, version: '9.9.9', notes: ''} : null}};
  });
  await openPlanner(page);
  const banner = page.locator('.desktop-update');
  await expect(banner).toBeVisible();
  const covered = [];
  for (const width of [1180, 1456, 1920]) {
    await page.setViewportSize({width, height: 780});
    for (const view of ['species', 'origin', 'ethics', 'civics', 'review']) {
      await goTo(page, view);
      const box = await banner.boundingBox();
      for (const button of await page.locator('#stage-foot button:visible').all()) {
        const at = await button.boundingBox();
        if (at.x + at.width > box.x && at.y + at.height > box.y) covered.push(`${view} at ${width}: ${await button.innerText()}`);
      }
    }
  }
  expect(covered).toEqual([]);
});

test('summary disclosures hide the native marker and draw the app chevron', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  await page.click('#stage-body [data-action="focus"][data-value="civic_entropy_drinkers"]');

  const summaries = page.locator('summary');
  await expect(summaries.first()).toBeVisible();
  const styles = await summaries.evaluateAll(elements => elements.map(element => {
    const style = getComputedStyle(element);
    const marker = getComputedStyle(element, '::marker');
    const chevron = getComputedStyle(element, '::after');
    return {
      text: element.textContent.trim(),
      listStyleType: style.listStyleType,
      markerContent: marker.content,
      chevronContent: chevron.content,
      chevronWidth: parseFloat(chevron.width),
      chevronHeight: parseFloat(chevron.height),
      chevronRight: parseFloat(chevron.borderRightWidth),
      chevronBottom: parseFloat(chevron.borderBottomWidth),
    };
  }));

  expect(styles.length).toBeGreaterThan(0);
  for (const style of styles) {
    expect(style.listStyleType, style.text).toBe('none');
    expect(style.markerContent, style.text).toBe('""');
    expect(style.chevronContent, style.text).toBe('""');
    expect(style.chevronWidth, style.text).toBeGreaterThan(0);
    expect(style.chevronHeight, style.text).toBeGreaterThan(0);
    expect(style.chevronRight, style.text).toBeGreaterThan(0);
    expect(style.chevronBottom, style.text).toBeGreaterThan(0);
  }
});

test('Next from Species to Review leaves the page unscrolled and the top bar at the top', async ({ page }) => {
  await openPlanner(page);
  // Something tall and out of flow gives the document room to scroll, as a page that overflows would.
  await page.evaluate(() => {
    const tall = document.createElement('div');
    tall.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:4000px';
    document.body.append(tall);
  });

  for (const heading of ['Origin', 'Ethics & authority', 'Civics', 'Review']) {
    await page.evaluate(() => window.scrollTo(0, 300));
    await nextStep(page);
    await expect(page.locator('#stage-head h2')).toHaveText(heading);
    expect(await page.evaluate(() => document.scrollingElement.scrollTop), heading).toBe(0);
    expect((await page.locator('.topbar').boundingBox()).y, heading).toBe(0);
  }
});

test('Compare with nothing to compare centres its heading and a readable message in one column', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'compare');

  const empty = page.locator('.compare-empty');
  await expect(empty.locator('h3')).toHaveText('Nothing to compare yet');
  const stage = await page.locator('#stage-body').boundingBox();
  const box = await empty.boundingBox();
  const heading = await empty.locator('h3').boundingBox();
  expect(box.width).toBeGreaterThan(400);
  expect(heading.height).toBeLessThan(40);
  expect(Math.abs((box.x + box.width / 2) - (stage.x + stage.width / 2))).toBeLessThan(20);
  const title = await page.locator('#stage-head h2').boundingBox();
  expect(Math.abs((title.x + title.width / 2) - (box.x + box.width / 2))).toBeLessThan(20);
});

test('leaving Civics clears the row trim margin', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'civics');
  const body = page.locator('#stage-body');
  expect(await body.evaluate(element => element.style.marginBottom)).not.toBe('');
  for (const view of ['origin', 'ethics', 'review', 'species']) {
    await goTo(page, view);
    const margin = await body.evaluate(element => ({inline: element.style.marginBottom, computed: getComputedStyle(element).marginBottom}));
    expect(margin, view).toEqual({inline: '', computed: '0px'});
  }
});
