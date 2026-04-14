import { Page, Locator, expect } from "@playwright/test";

/**
 * Generic reusable BasePage for ANY Playwright framework
 * No project-specific locators, selectors, or business logic
 */
export default class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  // -----------------------------
  // CORE RESOLVER
  // -----------------------------
  protected resolve(element: string | Locator): Locator {
    return typeof element === "string" ? this.page.locator(element) : element;
  }

  // -----------------------------
  // NAVIGATION
  // -----------------------------
  async navigate(url: string): Promise<void> {
    await this.page.goto(url);
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }

  async goBack(): Promise<void> {
    await this.page.goBack();
  }

  // -----------------------------
  // WAITING
  // -----------------------------
  async waitForElement(
    element: string | Locator,
    options?: { state?: "visible" | "hidden" | "attached" | "detached"; timeout?: number }
  ): Promise<Locator> {
    const locator = this.resolve(element);

    await locator.waitFor({
      state: options?.state ?? "visible",
      timeout: options?.timeout ?? 30000,
    });

    return locator;
  }

  async waitForNetworkIdle(): Promise<void> {
    await this.page.waitForLoadState("networkidle");
  }

  // -----------------------------
  // ACTIONS
  // -----------------------------
  async click(element: string | Locator, options?: { force?: boolean; timeout?: number }) {
    const locator = await this.waitForElement(element, {
      timeout: options?.timeout,
    });

    await locator.click({ force: options?.force });
  }

  async fill(element: string | Locator, value: string) {
    const locator = await this.waitForElement(element);
    await locator.fill(value);
  }

  async type(element: string | Locator, value: string) {
    const locator = await this.waitForElement(element);
    await locator.type(value);
  }

  async hover(element: string | Locator) {
    const locator = await this.waitForElement(element);
    await locator.hover();
  }

  async check(element: string | Locator) {
    const locator = await this.waitForElement(element);
    await locator.check();
  }

  async uncheck(element: string | Locator) {
    const locator = await this.waitForElement(element);
    await locator.uncheck();
  }

  // -----------------------------
  // DROPDOWNS (GENERIC)
  // -----------------------------
  async selectByValue(element: string | Locator, value: string) {
    const locator = await this.waitForElement(element);
    await locator.selectOption({ value });
  }

  async selectByLabel(element: string | Locator, label: string) {
    const locator = await this.waitForElement(element);
    await locator.selectOption({ label });
  }

  // -----------------------------
  // TEXT & VALUE
  // -----------------------------
  async getText(element: string | Locator): Promise<string> {
    const locator = await this.waitForElement(element);
    return (await locator.textContent())?.trim() ?? "";
  }

  async getValue(element: string | Locator): Promise<string> {
    const locator = await this.waitForElement(element);
    return await locator.inputValue();
  }

  // -----------------------------
  // ASSERTIONS (GENERIC ONLY)
  // -----------------------------
  async expectVisible(element: string | Locator) {
    await expect(this.resolve(element)).toBeVisible();
  }

  async expectHidden(element: string | Locator) {
    await expect(this.resolve(element)).toBeHidden();
  }

  async expectText(element: string | Locator, expected: string) {
    const text = await this.getText(element);
    expect(text).toBe(expected);
  }

  async expectContainsText(element: string | Locator, expected: string) {
    const text = await this.getText(element);
    expect(text).toContain(expected);
  }

  async expectUrlContains(partialUrl: string) {
    expect(this.page.url()).toContain(partialUrl);
  }

  // -----------------------------
  // UTILITIES
  // -----------------------------
  async isVisible(element: string | Locator): Promise<boolean> {
    try {
      return await this.resolve(element).isVisible();
    } catch {
      return false;
    }
  }

  async screenshot(name: string): Promise<void> {
    await this.page.screenshot({ path: `${name}.png`, fullPage: true });
  }

  // -----------------------------
  // Drag And Drop
  // -----------------------------

  async dragAndDrop(
    source: string | Locator,
    target: string | Locator,
    options?: { timeout?: number }
  ): Promise<void> {
    const src = await this.waitForElement(source, {
      timeout: options?.timeout,
    });
  
    const tgt = await this.waitForElement(target, {
      timeout: options?.timeout,
    });
  
    await src.dragTo(tgt);
  }

  async dragAndDropByMouse(
    source: string | Locator,
    target: string | Locator,
    options?: { timeout?: number; steps?: number }
  ): Promise<void> {
    const src = await this.waitForElement(source, {
      timeout: options?.timeout,
    });
  
    const tgt = await this.waitForElement(target, {
      timeout: options?.timeout,
    });
  
    const srcBox = await src.boundingBox();
    const tgtBox = await tgt.boundingBox();
  
    if (!srcBox || !tgtBox) {
      throw new Error("Drag failed: element not visible");
    }
  
    await this.page.mouse.move(
      srcBox.x + srcBox.width / 2,
      srcBox.y + srcBox.height / 2
    );
  
    await this.page.mouse.down();
  
    await this.page.waitForTimeout(200);
  
    await this.page.mouse.move(
      tgtBox.x + tgtBox.width / 2,
      tgtBox.y + tgtBox.height / 2,
      { steps: options?.steps ?? 10 }
    );
  
    await this.page.mouse.up();
  }

  async dragAndDropSmart(
    source: string | Locator,
    target: string | Locator,
    options?: { timeout?: number; retries?: number }
  ): Promise<void> {
    const retries = options?.retries ?? 2;
    let lastError: any;
  
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`Drag attempt ${attempt}`);
  
        // Step 1: Try fast method
        await this.dragAndDrop(source, target, options);
  
        // Step 2: Verify success
        const success = await this.verifyDragSuccess(source, target);
        if (!success) {
          throw new Error("Drag verification failed");
        }
  
        return; // SUCCESS → exit
  
      } catch (err) {
        lastError = err;
        console.warn(`Drag attempt ${attempt} failed`);
  
        // fallback on last attempt
        if (attempt === retries) {
          console.warn("Switching to fallback mouse drag...");
          await this.dragAndDropByMouse(source, target, options);
        }
      }
    }
  
    // final verification
    const finalCheck = await this.verifyDragSuccess(source, target);
    if (!finalCheck) {
      await this.page.screenshot({ path: "drag-failure.png" });
      throw new Error(`Drag failed after retries: ${lastError}`);
    }
  }

  async verifyDragSuccess(
    source: string | Locator,
    target: string | Locator
  ): Promise<boolean> {
    try {
      const src = this.resolve(source);
      const tgt = this.resolve(target);
  
      const srcBox = await src.boundingBox();
      const tgtBox = await tgt.boundingBox();
  
      if (!srcBox || !tgtBox) return false;
  
      // basic sanity check (customize per app)
      return true;
    } catch {
      return false;
    }
  }

}