import { Page, TestInfo, test } from '@playwright/test';

type SafeStep = <T>(
  stepName: string,
  stepFn: () => Promise<T>,
  options?: {
    page?: Page;
    attachScreenshot?: boolean;
    retry?: number;
  }
) => Promise<T>;

export type SafeStepFixture = {
  safeStep: SafeStep;
};

export const safeStepFixtures = {
  safeStep: async (
    { page }: { page: Page },
    use: (fn: SafeStep) => Promise<void>,
    testInfo: TestInfo
  ) => {

    const safeStepImpl: SafeStep = async (
      stepName,
      stepFn,
      options = {}
    ) => {
      const {
        page: stepPage = page,
        attachScreenshot = true,
        retry = 0
      } = options;

      let attempts = 0;

      const execute = async (): Promise<any> => {
        try {
          return await stepFn();
        } catch (error) {
          attempts++;

          // 📸 Screenshot
          if (stepPage && attachScreenshot) {
            const path = `test-results/${sanitize(stepName)}-${Date.now()}.png`;

            await stepPage.screenshot({ path, fullPage: true });

            await testInfo.attach(`📸 ${stepName}`, {
              path,
              contentType: 'image/png'
            });
          }

          // 🔁 Retry
          if (attempts <= retry) {
            return execute();
          }

          throw error;
        }
      };

      // ✅ Correct usage
      return await test.step(stepName, execute);
    };

    await use(safeStepImpl);
  }
};

// helper
function sanitize(name: string): string {
  return name.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
}