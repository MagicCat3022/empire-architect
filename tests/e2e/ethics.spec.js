const { test, expect } = require('@playwright/test');
const { openPlanner, goTo } = require('./helpers');

test('every ethic name shows beside the wheel and selected ethics are marked', async ({ page }) => {
  await openPlanner(page);
  await goTo(page, 'ethics');
  await expect(page.locator('.wheel-card')).toBeVisible();

  const wheel = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('.ethic-node')].map(el => el.dataset.value);
    const names = [...document.querySelectorAll('.wheel-names .wheel-name')].map(el => ({
      text: el.innerText.replace(/\s+/g, ' ').trim(),
      visible: el.getClientRects().length > 0,
    }));
    return { expected: ids.map(id => ({ id, name: window.DATA.entries[id].name })), names };
  });

  for (const { id, name } of wheel.expected) {
    const shown = wheel.names.find(entry => entry.text === name);
    expect(shown, `visible name for ${id}`).toBeTruthy();
    expect(shown.visible, `visible name for ${id}`).toBe(true);
  }
  expect(wheel.names.filter(entry => entry.visible)).toHaveLength(wheel.expected.length);

  await page.click('.ethic-node[data-value="ethic_fanatic_spiritualist"]');
  await page.click('.ethic-node[data-value="ethic_authoritarian"]');

  const selected = page.locator('.wheel-name.is-selected');
  await expect(selected).toHaveCount(2);
  expect((await selected.allInnerTexts()).sort()).toEqual(['Authoritarian', 'Fanatic Spiritualist']);

  const colors = await page.evaluate(() => {
    const chosen = document.querySelector('.wheel-name.is-selected');
    const other = [...document.querySelectorAll('.wheel-name:not(.is-selected)')].find(el => el.getClientRects().length);
    return { chosen: getComputedStyle(chosen).color, other: getComputedStyle(other).color };
  });
  expect(colors.chosen).not.toBe(colors.other);
});
