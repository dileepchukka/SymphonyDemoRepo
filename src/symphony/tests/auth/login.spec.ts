import { test, expect } from "@fixtures/base.fixture";
import { getUser } from "@config/userConfig";

test.describe("Auth · Login", () => {
  test(
    "Valid user can sign in to Symphony via Microsoft OAuth",
    { tag: ["@smoke", "@Admin1", "@TC_001"] },
    async ({ pageManager: pm }) => {
      const credentials = getUser("@Admin1");
      const symphonyUrl = process.env.BASE_URL!.replace(/\/+$/, "");

      await test.step("Navigate to Symphony login page", async () => {
        await pm.loginWorkflow.loginAsValidUser(symphonyUrl, {
          username: credentials.email,
          password: credentials.password,
        });
      });

      await test.step("Verify successful login to Symphony", async () => {
        // Wait for post-login page to fully load
        await pm.loginPage.waitForPostLoginPage();
        
        const profileVisible = await pm.loginPage.isUserProfileVisible();
        const dashboardVisible = await pm.loginPage.isDashboardVisible();
        
        expect(
          profileVisible || dashboardVisible,
          "Expected the User Profile link or Dashboard heading to be visible after successful login"
        ).toBeTruthy();
      });
    }
  );
});
