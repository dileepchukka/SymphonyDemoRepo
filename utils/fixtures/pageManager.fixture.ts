import { Page } from '@playwright/test';
import { PageManager } from '@managers/pageManager';

export type PageManagerFixture = {
  pageManager: PageManager;
  LoggedInPageManager: PageManager;
};

export const pmFixture = {
  pageManager: async (
    { page }: { page: Page },
    use: (pm: PageManager) => Promise<void>
  ) => {
    const pm = new PageManager(page);
    await use(pm);
  },
  LoggedInPageManager: async (
    { loggedInPage }: { loggedInPage: Page },
    use: (pm: PageManager) => Promise<void>
  ) => {
    const pm = new PageManager(loggedInPage);
    await use(pm);
  },
};