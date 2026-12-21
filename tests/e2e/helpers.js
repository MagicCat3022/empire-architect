const { expect } = require('@playwright/test');

async function openPlanner(page) {
  const errors = [];
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text());
  });
  page.on('pageerror', error => errors.push(error.message));
  await page.goto('/');
  await expect(page.locator('#stage-head h2')).toHaveText('Species type');
  return errors;
}

async function goTo(page, view) {
  await page.click(`#nav [data-action="go"][data-value="${view}"]`);
}

async function nextStep(page) {
  await page.locator('#stage-foot [data-action="go"]').last().click();
}

module.exports = { openPlanner, goTo, nextStep };
