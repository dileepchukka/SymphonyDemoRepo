import { test } from '../utils/fixtures/base.fixture';
import { expect } from '@playwright/test';
import { LoginWorkflow } from '../src/symphony/workflows/loginWorkflow';
import { getUser } from '../config/userConfig';
//Testing tejaswi comment
test('Login and verify dashboard', {
  tag: ['@Smoke', '@Admin1', '@TC0001']
}, async ({ page, pageManager }) => {
  await pageManager.loginWorkflow.loginAsValidUser(`/web/index.php/auth/login`, "@Admin1");
});

test.only('Dashboard should be visible', {
  tag: ['@Smoke', '@Member1', '@TC0002']
}, async ({ loggedInPage}) => {

  await loggedInPage.goto('/web/index.php/dashboard/index');

  await expect(
    loggedInPage.getByRole('heading', { name: 'Dashboard' })
  ).toBeVisible();
});

// test('Verify Dashboard page loads', {
//   tag: ['@Smoke', '@Admin1']
// }, async ({ page }) => {

//   await page.goto('/web/index.php/dashboard/index');

//   await expect(page.getByText('Time at Work')).toBeVisible();
// });

// test('Verify Sidebar menu is visible', {
//   tag: ['@Smoke', '@Admin1']
// }, async ({ page }) => {

//   await page.goto('/web/index.php/dashboard/index');

//   await expect(page.getByRole('link', { name: 'Admin' })).toBeVisible();
//   await expect(page.getByRole('link', { name: 'PIM' })).toBeVisible();
// });