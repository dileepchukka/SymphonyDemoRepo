import { Page } from '@playwright/test';
import { PageManager } from '../../src/symphony/pageManager';

export type PageManagerFixture = {
  pageManager: PageManager;
};

export const pmFixture = {
  pageManager: async (
    { page }: { page: Page },
    use: (pm: PageManager) => Promise<void>
  ) => {
    const pm = new PageManager(page);
    await use(pm);
  },
};