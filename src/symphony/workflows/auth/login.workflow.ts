import { PageManager } from "@managers/pageManager";
import { LoginUser } from "@data/types";

/**
 * Business scenarios for Symphony login (Azure B2C → Microsoft OAuth flow).
 * Composes ATOMIC `LoginPage` methods. Different scenarios reuse the SAME
 * page methods with DIFFERENT test data — that is the entire point of the
 * page/workflow split.
 */
export class LoginWorkflow {
  constructor(private readonly pm: PageManager) {}

  /**
   * Scenario: log in with valid Microsoft credentials and reach Symphony.
   * Flow: Symphony URL → B2C (email + Continue) → Microsoft (password + Sign In) → Symphony.
   */
  async loginAsValidUser(symphonyUrl: string, user: LoginUser): Promise<void> {
    // Navigate to Symphony (redirects to Azure B2C)
    await this.pm.loginPage.gotoLoginPage(symphonyUrl);
    
    // Enter email on B2C page
    await this.pm.loginPage.enterEmail(user.username);
    await this.pm.loginPage.clickContinue();
    
    // Enter password on Microsoft OAuth page
    await this.pm.loginPage.enterPassword(user.password);
    await this.pm.loginPage.clickSignIn();
    
    // Handle "Stay signed in?" prompt if it appears
    await this.pm.loginPage.handleStaySignedInPrompt();
    
    // Wait for final redirect to Symphony
    await this.pm.loginPage.waitForLoginCompletion();
  }

}
