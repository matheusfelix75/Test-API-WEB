import { Before, After, Status } from '@cucumber/cucumber';
import { chromium } from '@playwright/test';
import { ApiWorld } from '../../../api/features/support/world';

// Hanya skenario ber-tag @web yang membuka browser. Skenario @api murni tidak terpengaruh.
// Tampilkan browser: set HEADED=1 (PowerShell: $env:HEADED=1)
Before({ tags: '@web' }, async function (this: ApiWorld) {
  this.browser = await chromium.launch({ headless: process.env.HEADED !== '1' });
  this.page = await this.browser.newPage();
});

After({ tags: '@web' }, async function (this: ApiWorld, scenario) {
  if (scenario.result?.status === Status.FAILED && this.page) {
    this.attach(await this.page.screenshot(), 'image/png');
  }
  await this.browser?.close();
});
