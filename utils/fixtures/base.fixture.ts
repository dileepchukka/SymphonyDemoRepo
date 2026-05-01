// utils/fixtures/base.fixture.ts

import { test as base } from '@playwright/test';
import { userFixtures, UserFixtures } from './loggedInPage.fixture';
import { pmFixture, PageManagerFixture } from './pageManager.fixture';


// 🔹 Combine all fixture types
type MyFixtures = UserFixtures & PageManagerFixture;

// 🔹 Compose fixtures
export const test = base.extend<MyFixtures>({
    ...userFixtures,
    ...pmFixture,
});

// 🔹 Re-export expect
export { expect } from '@playwright/test';