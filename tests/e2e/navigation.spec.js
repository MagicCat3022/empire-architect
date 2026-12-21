const { test, expect } = require('@playwright/test');
const { openPlanner, goTo, nextStep } = require('./helpers');

test('Next and Back move focus to the new step heading', async ({ page }) => {
  await openPlanner(page);

  await nextStep(page);
  await expect(page.locator('#stage-head h2')).toHaveText('Origin');
  await expect(page.locator('#stage-head h2')).toBeFocused();

  await page.locator('#stage-foot [data-action="go"]').first().click();
  await expect(page.locator('#stage-head h2')).toHaveText('Species type');
  await expect(page.locator('#stage-head h2')).toBeFocused();
});

test('summary disclosures hide the native marker and draw the app chevron', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'origin');
  await page.click('#stage-body [data-action="toggle"][data-value="origin_great_mosaic"]');
  await goTo(page, 'review');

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
