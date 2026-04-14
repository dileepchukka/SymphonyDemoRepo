import { Page } from '@playwright/test';
import { LoginPage } from '../modules/pages/login.page';

export class DashboardWorkflow {
  private loginPage: LoginPage;

  constructor(private page: Page) {
    this.loginPage = new LoginPage(page);
  }

  async openLoginPage(url: string) {
    await this.loginPage.gotoLogin(url);
  }

  async login(username: string, password: string) {
    await this.loginPage.fillUsername(username);
    await this.loginPage.fillPassword(password);
    await this.loginPage.clickLogin();
  }

  async loginAsValidUser(url: string, username: string, password: string) {
    await this.openLoginPage(url);
    await this.login(username, password);
  }

  async loginAndCheckDashboard(url: string, username: string, password: string) {
    await this.loginAsValidUser(url, username, password);
    return await this.loginPage.isDashboardVisible();
  }

  async loginExpectFailure(url: string, username: string, password: string) {
    await this.openLoginPage(url);
    await this.login(username, password);
    return await this.loginPage.getErrorText();
  }
}