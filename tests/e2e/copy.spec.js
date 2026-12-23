import { test, expect } from '@playwright/test';
import { openPlanner, goTo } from './helpers.js';

test('the open build reaches the command-line copy after a change', async ({ page }) => {
  // The planner sends no copy from an automated browser.
  await page.addInitScript(() => Object.defineProperty(Navigator.prototype, 'webdriver', { get: () => false }));
  let copy;
  await page.route('**/api/builds', route => {
    copy = route.request().postDataJSON();
    return route.fulfill({ json: {} });
  });
  await openPlanner(page);
  await page.click('[data-action="pick-species"][data-value="MACHINE"]');
  await goTo(page, 'ethics');
  await page.fill('#name', 'Open Build');
  await expect.poll(() => [copy?.build.name, copy?.build.species]).toEqual(['Open Build', 'MACHINE']);
});
