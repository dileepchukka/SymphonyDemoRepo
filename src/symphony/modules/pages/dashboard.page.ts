import { Page } from "@playwright/test";
import BasePage from "../../BasePage";
import { LoginLocators } from "../locators/login.locators";

export class DashboardPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async gotoDashboard(url: string) {
    await this.navigate(url);
  }

  async fillUsername(username: string) {
    await this.fill(LoginLocators.username, username);
  }

  async fillPassword(password: string) {
    await this.fill(LoginLocators.password, password);
  }

  async clickLogin() {
    await this.click(LoginLocators.loginButton);
  }

  async getErrorText(): Promise<string> {
    return (await this.getText(LoginLocators.errorMessage)) ?? "";
  }

  async isDashboardVisible(): Promise<boolean> {
    return await this.isVisible(LoginLocators.dashboardHeader);
  }
}