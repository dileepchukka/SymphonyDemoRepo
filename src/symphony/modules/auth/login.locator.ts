import { Page, Locator } from "@playwright/test";

/**
 * Selectors for the Symphony Login screen.
 *
 * Symphony uses Azure B2C → Microsoft OAuth flow:
 * 1. Navigate to BASE_URL → auto-redirects to B2C
 * 2. Enter email on B2C page, click Continue
 * 3. Redirected to Microsoft login, enter password, click Sign in
 * 4. Optional: "Stay signed in?" prompt
 * 5. Redirected back to Symphony app
 *
 * Updated for Symphony dev environment - 2026-05-01
 */
export class LoginLocators {
  constructor(private readonly page: Page) {}

  // ---------- Azure B2C page (step 1) ----------
  get emailInput(): Locator {
    // Azure B2C email input - try multiple selectors
    return this.page.locator('input[type="email"], input[name="logonIdentifier"]').first();
  }

  get continueButton(): Locator {
    return this.page.getByRole("button", { name: /continue/i });
  }

  // ---------- Microsoft OAuth page (step 2) ----------
  get passwordInput(): Locator {
    // Microsoft login password input
    return this.page.locator('input[type="password"], input[name="passwd"]').first();
  }

  get signInButton(): Locator {
    return this.page.getByRole("button", { name: /sign in/i });
  }

  // ---------- Stay signed in prompt (step 3) ----------
  get staySignedInYesButton(): Locator {
    return this.page.getByRole("button", { name: /yes/i });
  }

  get staySignedInNoButton(): Locator {
    return this.page.getByRole("button", { name: /no/i });
  }

  // ---------- feedback ----------
  get errorMessage(): Locator {
    return this.page.locator('[role="alert"]');
  }

  // ---------- post-login signals (Symphony app) ----------
  get userProfileLink(): Locator {
    return this.page.getByRole("link", { name: /user profile/i });
  }

  get dashboardHeading(): Locator {
    return this.page.getByRole("heading", { name: /dashboard/i });
  }
}
