import { Page } from "@playwright/test";
import { Actions } from "@core/actions";

/**
 * Navigation Component - Application navigation behaviors
 * Contains methods for navigating between different sections of the application
 */
export class NavigationComponent {
  private readonly actions: Actions;

  // Locators for navigation elements
  private readonly locators = {
    dashboardLink: "[data-testid='nav-dashboard'], .nav-dashboard, a[href*='dashboard']",
    leaveLink: "[data-testid='nav-leave'], .nav-leave, a[href*='leave']",
    adminLink: "[data-testid='nav-admin'], .nav-admin, a[href*='admin']",
    menuContainer: "[data-testid='nav-menu'], .nav-menu, .navigation-menu",
    submenuContainer: "[data-testid='submenu'], .submenu"
  };

  constructor(private readonly page: Page, actions: Actions) {
    this.actions = actions;
  }

  // -----------------------------
  // MAIN NAVIGATION
  // -----------------------------
  async goToDashboard(): Promise<void> {
    await this.actions.click(this.locators.dashboardLink);
    await this.actions.waitForNetworkIdle();
  }

  async goToLeave(): Promise<void> {
    await this.actions.click(this.locators.leaveLink);
    await this.actions.waitForNetworkIdle();
  }

  async goToAdmin(): Promise<void> {
    await this.actions.click(this.locators.adminLink);
    await this.actions.waitForNetworkIdle();
  }

  // -----------------------------
  // MENU OPERATIONS
  // -----------------------------
  async openMenu(menuName: string): Promise<void> {
    const menuSelector = `[data-testid='nav-${menuName}'], .nav-${menuName}, a[href*='${menuName}']`;
    await this.actions.click(menuSelector);
  }

  async openSubMenu(parentMenu: string, childMenu: string): Promise<void> {
    // First open the parent menu
    await this.openMenu(parentMenu);

    // Then click the child menu item
    const submenuSelector = `[data-testid='submenu-${childMenu}'], .submenu-${childMenu}, a[href*='${childMenu}']`;
    await this.actions.click(submenuSelector);
    await this.actions.waitForNetworkIdle();
  }

  async isMenuActive(menuName: string): Promise<boolean> {
    const menuSelector = `[data-testid='nav-${menuName}'], .nav-${menuName}`;
    const menuElement = this.page.locator(menuSelector);
    const classList = await menuElement.getAttribute('class') || '';
    return classList.includes('active') || classList.includes('selected');
  }

  // -----------------------------
  // NAVIGATION STATE
  // -----------------------------
  async getCurrentPageFromNav(): Promise<string> {
    // Find the active navigation item
    const activeItem = this.page.locator(`${this.locators.menuContainer} .active, ${this.locators.menuContainer} .selected`);
    return await activeItem.textContent() || '';
  }

  async waitForNavigationComplete(expectedUrl?: string): Promise<void> {
    await this.actions.waitForNetworkIdle();
    if (expectedUrl) {
      await this.actions.expectUrlContains(expectedUrl);
    }
  }

  // -----------------------------
  // BREADCRUMB NAVIGATION
  // -----------------------------
  async navigateViaBreadcrumb(level: number): Promise<void> {
    const breadcrumbSelector = `.breadcrumb li:nth-child(${level}) a, [data-testid='breadcrumb-${level}'] a`;
    await this.actions.click(breadcrumbSelector);
    await this.actions.waitForNetworkIdle();
  }

  async getBreadcrumbText(): Promise<string[]> {
    const breadcrumbs = this.page.locator('.breadcrumb li, [data-testid*="breadcrumb"]');
    return await breadcrumbs.allTextContents();
  }

  // -----------------------------
  // QUICK NAVIGATION HELPERS
  // -----------------------------
  async goToSection(section: 'dashboard' | 'leave' | 'admin'): Promise<void> {
    switch (section) {
      case 'dashboard':
        await this.goToDashboard();
        break;
      case 'leave':
        await this.goToLeave();
        break;
      case 'admin':
        await this.goToAdmin();
        break;
    }
  }

  async isNavigationReady(): Promise<boolean> {
    return await this.actions.isVisible(this.locators.menuContainer);
  }
}