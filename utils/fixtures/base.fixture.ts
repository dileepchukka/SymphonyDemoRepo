// utils/fixtures/base.fixture.ts

import { test as base } from '@playwright/test';
import { userFixtures, UserFixtures } from './loggedInPage.fixture';
import { safeStepFixtures, SafeStepFixture } from './safeStep.fixture';
import { pmFixture, PageManagerFixture } from './pageManager.fixture';

// 🔹 Combine all fixture types
type MyFixtures = UserFixtures & SafeStepFixture & PageManagerFixture;

// 🔹 Compose fixtures
export const test = base.extend<MyFixtures>({
  ...userFixtures,
  ...safeStepFixtures,
  ...pmFixture,
});

// 🔹 Re-export expect
export { expect } from '@playwright/test';