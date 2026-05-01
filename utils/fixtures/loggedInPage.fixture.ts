import { test , Browser, Page, TestInfo } from "@playwright/test";
import { ensureStorageState } from "@managers/sessionManager";

export type UserFixtures = {
  loggedInPage: Page;
};

export const userFixtures = {
  loggedInPage: async (
    { browser }: { browser: Browser },
    use: (page: Page) => Promise<void>,
    testInfo: TestInfo
  ) => {

    const tag = await test.step('Extract user tag', async () => {
      const foundTag = testInfo.tags.find(t =>
        /^@(Admin|Member)\d+$/.test(t)
      );

      if (!foundTag) {
        throw new Error("❌ User tag missing (e.g., @Admin1)");
      }

      return foundTag;
    });

    const { context, page } = await test.step('Create session', async () => {
      return await ensureStorageState(browser, tag);
    });

    await use(page);

    await test.step('Teardown: close context', async () => {
      await context.close();
    });
  }
};