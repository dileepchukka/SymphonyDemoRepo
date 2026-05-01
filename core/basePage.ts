import { Page } from "@playwright/test";
import { Actions } from "../core/actions"; // update path based on your structure

export class BasePage {
  protected page: Page;
  protected actions: Actions;

  constructor(page: Page) {
    this.page = page;
    this.actions = new Actions(page);
  }

  // 🔹 Navigation
  async navigate(url: string): Promise<void> {
    await this.page.goto(url);
  }

  // 🔹 Page Load Handling
  async waitForPageLoad(state: "load" | "domcontentloaded" | "networkidle" = "load"): Promise<void> {
    await this.page.waitForLoadState(state);
  }

  // 🔹 URL Helpers
  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  async verifyUrlContains(partialUrl: string): Promise<boolean> {
    return this.page.url().includes(partialUrl);
  }

  // 🔹 Title Helpers
  async getTitle(): Promise<string> {
    return await this.page.title();
  }

  async verifyTitleContains(expected: string): Promise<boolean> {
    const title = await this.page.title();
    return title.includes(expected);
  }

  // 🔹 Reload / Navigation Controls
  async reload(): Promise<void> {
    await this.page.reload();
  }

  async goBack(): Promise<void> {
    await this.page.goBack();
  }

  async goForward(): Promise<void> {
    await this.page.goForward();
  }

  // 🔹 Wait Helpers (generic page-level waits)
  async waitForTimeout(ms: number): Promise<void> {
    await this.page.waitForTimeout(ms);
  }

  // 🔹 Generic Visibility Check (optional wrapper)
  async isVisible(selector: string): Promise<boolean> {
    return await this.page.locator(selector).isVisible();
  }
}