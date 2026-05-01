import { Page } from "@playwright/test";
import { Actions } from "@core/actions";
import { BasePage } from "@core/basePage";
import { LoginLocators } from "./login.locator";

/**
 * Page object for the Symphony Login screen
 * ATOMIC UI methods only — one method = one user gesture (or one read).
 * No business scenarios live here; those belong in `LoginWorkflow`.
 */
export class LoginPage extends BasePage {
  constructor(
    page: Page,
    protected readonly actions: Actions,
    private readonly locators: LoginLocators
  ) {
    super(page);
  }

  // ---------- atomic UI gestures ----------

  /** Navigate to the given Symphony URL (auto-redirects to Azure B2C). */
  async gotoLoginPage(symphonyUrl: string): Promise<void> {
    // Navigate and wait for the redirect to complete
    await this.page.goto(symphonyUrl, { 
      waitUntil: 'domcontentloaded',
      timeout: 30000 
    });
    
    // Wait for navigation to settle (redirect to Azure B2C happens here)
    await this.page.waitForLoadState('networkidle', { timeout: 30000 });
    
    // Check if we landed on an error page (Azure B2C configuration issue)
    const currentUrl = this.page.url();
    if (currentUrl.includes('#error=server_error') || currentUrl.includes('AADB2C90047')) {
      throw new Error(
        `Azure B2C configuration error detected. The B2C custom HTML resource is not accessible. ` +
        `URL: ${currentUrl}. Please contact your infrastructure team to fix the Azure B2C setup.`
      );
    }
    
    // Wait for email input to be visible on Azure B2C page
    await this.page.waitForSelector('input[type="email"], input[name="logonIdentifier"]', { 
      state: 'visible',
      timeout: 15000 
    });
  }

  /** Type the given value into the email field (Azure B2C page). */
  async enterEmail(email: string): Promise<void> {
    await this.actions.fill(this.locators.emailInput, email);
  }

  /** Click the Continue button (triggers redirect to Microsoft OAuth). */
  async clickContinue(): Promise<void> {
    await this.actions.click(this.locators.continueButton);
    // Wait for navigation to Microsoft login page
    await this.page.waitForURL(url => url.href.includes('login.microsoftonline.com'), { timeout: 15000 });
    await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 });
    // Wait for password input to appear
    await this.page.waitForSelector('input[type="password"], input[name="passwd"]', { 
      state: 'visible',
      timeout: 10000 
    });
  }

  /** Type the given value into the password field (Microsoft OAuth page). */
  async enterPassword(password: string): Promise<void> {
    await this.actions.fill(this.locators.passwordInput, password);
  }

  /** Click the Sign In button (completes auth, redirects to Symphony). */
  async clickSignIn(): Promise<void> {
    // Click sign in and wait for navigation
    await Promise.all([
      this.page.waitForNavigation({ waitUntil: 'domcontentloaded', timeout: 30000 }),
      this.actions.click(this.locators.signInButton)
    ]);
  }

  /** Handle "Stay signed in?" prompt if it appears. */
  async handleStaySignedInPrompt(): Promise<void> {
    try {
      // Check if "Stay signed in?" or "Don't show this again" prompt appears
      const yesButton = this.page.locator('input[type="submit"][value="Yes"], button:has-text("Yes")').first();
      const isVisible = await yesButton.isVisible({ timeout: 5000 });
      
      if (isVisible) {
        await yesButton.click();
        await this.page.waitForLoadState('domcontentloaded', { timeout: 15000 });
      }
    } catch {
      // Prompt not shown, continue
    }
  }

  /** Wait for login process to complete and Symphony app to load. */
  async waitForLoginCompletion(): Promise<void> {
    // Wait for final redirect back to Symphony
    await this.page.waitForURL(url => url.href.includes('symphony'), { 
      timeout: 60000 
    });
    // Wait for page to fully load
    await this.page.waitForLoadState('networkidle', { timeout: 30000 });
    // Wait for either Dashboard or User Profile to appear
    await this.page.waitForSelector('heading:has-text("Dashboard"), button:has-text("User Profile")', {
      timeout: 15000
    });
  }

  /** Wait for post-login page to fully load. */
  async waitForPostLoginPage(): Promise<void> {
    await this.page.waitForLoadState("networkidle", { timeout: 20000 });
  }

  // ---------- atomic verifiers (return data; do NOT assert) ----------

  /** Returns the visible error text (empty string if none). */
  async getErrorText(): Promise<string> {
    try {
      return await this.actions.getText(this.locators.errorMessage);
    } catch {
      return "";
    }
  }

  /** True if the User Profile link is visible (post-login Symphony app). */
  async isUserProfileVisible(): Promise<boolean> {
    try {
      const userProfile = this.page.locator('button:has-text("User Profile"), img[alt="User Profile"]').first();
      return await userProfile.isVisible({ timeout: 10000 });
    } catch {
      return false;
    }
  }

  /** True if the Dashboard heading is visible (post-login Symphony app). */
  async isDashboardVisible(): Promise<boolean> {
    try {
      const dashboard = this.page.locator('h1:has-text("Dashboard"), heading:has-text("Dashboard")').first();
      return await dashboard.isVisible({ timeout: 10000 });
    } catch {
      return false;
    }
  }
}
