import { expect } from '@playwright/test';
import { test } from '../core';

test('Operation Theater scheduling page loads', async ({ page }) => {
  await page.goto('home/operation-theater/ot-scheduling');

  await expect(page.getByTestId('ot-page-header')).toBeVisible();
  await expect(page.getByText('Operation Theater')).toBeVisible();
});
