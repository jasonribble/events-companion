import { BasePage, PAGE_TIMEOUT_MS } from './BasePage.js';

export class HomePage extends BasePage {
  async clickEvents(): Promise<void> {
    await this.page.locator("a[href='/events']").first().click({ timeout: PAGE_TIMEOUT_MS });
  }
}
