// utils/fixtures/user.fixture.ts

import { Browser, Page, TestInfo } from "@playwright/test";
import { ensureStorageState } from "../sessionManager";

export type UserFixtures = {
  loggedInPage: Page;
};

export const userFixtures = {
  loggedInPage: async (
    { browser }: { browser: Browser },
    use: (page: Page) => Promise<void>,
    testInfo: TestInfo
  ) => {
    const tag = testInfo.tags.find(t =>
      /^@(Admin|Member)\d+$/.test(t)
    );

    if (!tag) {
      throw new Error("❌ User tag missing (e.g., @Admin1)");
    }

    const { context, page } = await ensureStorageState(browser, tag);

    await use(page);

    await context.close();
  }
};