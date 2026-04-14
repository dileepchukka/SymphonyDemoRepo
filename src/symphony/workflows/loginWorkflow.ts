import { Page } from '@playwright/test';
import { LoginPage } from '../modules/pages/login.page';
import { getUser } from '../../../config/userConfig';

export class LoginWorkflow {
  private loginPage: LoginPage;

  constructor(private page: Page) {
    this.loginPage = new LoginPage(page);
  }

  async openLoginPage(url: string) {
    await this.loginPage.gotoLogin(url);
  }

  async login(userTag: string) {
    const user = getUser(userTag);
    await this.loginPage.fillUsername(user.email);
    await this.loginPage.fillPassword(user.password);
    await this.loginPage.clickLogin();
  }

  async loginAsValidUser(url: string, userTag: string) {
    await this.openLoginPage(url);
    await this.login(userTag);
  }

  async loginAs(userTag: string) {
  await this.login(userTag);
  }

  async loginAndCheckDashboard(url: string, userTag: string) {
    await this.loginAsValidUser(url, userTag);
    return await this.loginPage.isDashboardVisible();
  }

  async loginExpectFailure(url: string, userTag: string) {
    await this.openLoginPage(url);
    await this.login(userTag);
    return await this.loginPage.getErrorText();
  }
}