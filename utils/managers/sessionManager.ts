import fs from 'fs';
import path from 'path';
import { Browser, BrowserContext, Page } from '@playwright/test';
import { getUser } from '@config/userConfig';
import { PageManager } from '@managers/pageManager';

const SESSION_DIR = 'storage';
const MAX_RETRIES = 2;
const baseURL = process.env.BASE_URL || 'https://symphonydev.complexcaresolutions.com';

/**
 * Ensures a valid session exists (lazy loading)
 */
export async function ensureStorageState(
  browser: Browser,
  tag: string
): Promise<{ context: BrowserContext; page: Page; storagePath: string }> {

  const fileName = tag.replace('@', '');
  const storagePath = path.join(SESSION_DIR, `${fileName}.json`);

  // 🔒 Ensure storage directory exists
  fs.mkdirSync(SESSION_DIR, { recursive: true });

  // 🟢 CASE 1: Session exists → try reuse
  if (fs.existsSync(storagePath)) {
    console.log(`🔄 Reusing session for ${fileName}`);

    try {
      const context = await browser.newContext({
        storageState: storagePath,
        baseURL
      });

      const page = await context.newPage();

      const valid = await isSessionValid(page);

      if (valid) {
        return { context, page, storagePath };
      }

      console.warn(`⚠️ Session invalid for ${fileName}, recreating...`);
      await context.close();
      safeDelete(storagePath);

    } catch (err) {
      console.error(`❌ Corrupted session file for ${fileName}, recreating...`);
      safeDelete(storagePath);
    }
  }

  // 🔴 CASE 2: Create new session (with retry)
  return await createSessionWithRetry(browser, tag, storagePath);
}

/**
 * Retry wrapper for session creation
 */
async function createSessionWithRetry(
  browser: Browser,
  tag: string,
  storagePath: string
) {
  let lastError: any;

  for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
    try {
      console.log(`🚀 Creating session (Attempt ${attempt}) for ${tag}`);
      return await createSession(browser, tag, storagePath);
    } catch (err) {
      lastError = err;
      console.error(`❌ Attempt ${attempt} failed for ${tag}`);

      if (attempt < MAX_RETRIES) {
        await delay(2000); // small wait before retry
      }
    }
  }

  throw new Error(`💥 All retries failed for ${tag}: ${lastError}`);
}

/**
 * Creates login session and saves storage state
 */
async function createSession(
  browser: Browser,
  tag: string,
  storagePath: string
): Promise<{ context: BrowserContext; page: Page; storagePath: string }> {

  const user = getUser(tag);

  const context = await browser.newContext({ baseURL });
  const page = await context.newPage();

  try {
    const pm = new PageManager(page);

    // Login using the workflow with correct parameters
    await pm.loginWorkflow.loginAsValidUser(baseURL, {
      username: user.email,
      password: user.password
    });

    // Wait for successful login - Symphony should be loaded
    await page.waitForURL(url => url.href.includes('symphony'), { timeout: 60_000 });
    await page.waitForLoadState('networkidle', { timeout: 30_000 });

    // 💾 Save session
    await context.storageState({ path: storagePath });

    console.log(`✅ Session saved for ${tag}`);

    return { context, page, storagePath };

  } catch (error) {
    await context.close();
    throw new Error(`Login failed for ${tag}: ${error}`);
  }
}

/**
 * Validates if session is still active
 */
async function isSessionValid(page: Page): Promise<boolean> {
  try {
    await page.goto(baseURL, { timeout: 15000 });
    await page.waitForLoadState('networkidle', { timeout: 10000 });

    // Check if we're redirected to login page (Azure B2C)
    const currentUrl = page.url();
    const isOnLoginPage = currentUrl.includes('b2clogin.com') || 
                          currentUrl.includes('login.microsoftonline.com') ||
                          currentUrl.includes('/auth/login');

    // If we're on login page, session is invalid
    if (isOnLoginPage) {
      return false;
    }

    // Check for post-login elements (Dashboard or User Profile)
    const dashboardVisible = await page.locator('h1:has-text("Dashboard"), heading:has-text("Dashboard")').isVisible({ timeout: 5000 }).catch(() => false);
    const userProfileVisible = await page.locator('button:has-text("User Profile")').isVisible({ timeout: 5000 }).catch(() => false);

    return dashboardVisible || userProfileVisible;

  } catch {
    return false;
  }
}

/**
 * Safe delete (prevents crash)
 */
function safeDelete(filePath: string) {
  try {
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      console.log(`🗑️ Deleted invalid session: ${filePath}`);
    }
  } catch (err) {
    console.warn(`⚠️ Failed to delete session file: ${filePath}`);
  }
}

/**
 * Utility delay
 */
function delay(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Manual session delete
 */
export function deleteSession(tag: string): void {
  const fileName = tag.replace('@', '');
  const storagePath = path.join(SESSION_DIR, `${fileName}.json`);

  safeDelete(storagePath);
}