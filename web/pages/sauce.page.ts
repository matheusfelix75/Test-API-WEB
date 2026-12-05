import { Page } from '@playwright/test';

// Page Object untuk situs latihan https://www.saucedemo.com
export class SaucePage {
  constructor(private page: Page, private baseURL: string) {}

  async open() {
    await this.page.goto(this.baseURL);
  }

  async login(username: string, password: string) {
    await this.page.locator('[data-test="username"]').fill(username);
    await this.page.locator('[data-test="password"]').fill(password);
    await this.page.locator('[data-test="login-button"]').click();
  }

  get productTitle() {
    return this.page.locator('[data-test="title"]');
  }

  get errorMessage() {
    return this.page.locator('[data-test="error"]');
  }

  async addFirstProductToCart() {
    await this.page.locator('.inventory_item button').first().click();
  }

  get cartBadge() {
    return this.page.locator('[data-test="shopping-cart-badge"]');
  }
}
