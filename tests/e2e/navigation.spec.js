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
