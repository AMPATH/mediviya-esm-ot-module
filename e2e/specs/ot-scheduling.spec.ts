import { expect } from '@playwright/test';
import { test } from '../core';

test('Operation Theater scheduling page loads', async ({ page }) => {
  await page.goto('home/operation-theater/ot-scheduling');

  const pageHeader = page.getByTestId('ot-page-header');
  await expect(pageHeader).toBeVisible();
  await expect(pageHeader.getByText('Operation Theater')).toBeVisible();
});
