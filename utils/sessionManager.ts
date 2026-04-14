import fs from 'fs';
import path from 'path';
import { Browser, BrowserContext, Page } from '@playwright/test';
import { getUser } from '../config/userConfig';
import { LoginWorkflow } from '../src/symphony/workflows/loginWorkflow';

const SESSION_DIR = 'storage';
const MAX_RETRIES = 2;
const baseURL = process.env.BASE_URL || 'https://opensource-demo.orangehrmlive.com';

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
    const loginWorkflow = new LoginWorkflow(page);

    await loginWorkflow.loginAsValidUser(
      `${baseURL}/web/index.php/auth/login`,
      tag
    );

    await page.waitForURL(/\/dashboard/i, { timeout: 60_000 });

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
    await page.goto('/dashboard', { timeout: 15000 });

    // 🔍 Adjust selector based on your app
    const isLoginVisible = await page.locator('input[name="username"]').isVisible().catch(() => false);

    return !isLoginVisible;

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