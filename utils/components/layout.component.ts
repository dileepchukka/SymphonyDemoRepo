import { Page } from "@playwright/test";
import { Actions } from "@core/actions";

/**
 * Layout Component - Application shell and layout behaviors
 * Contains methods for interacting with the application's layout structure
 */
export class LayoutComponent {
  private readonly actions: Actions;

  // Locators for layout elements
  private readonly locators = {
    userMenu: "[data-testid='user-menu'], .user-menu, .user-dropdown",
    userMenuTrigger: "[data-testid='user-menu-trigger'], .user-menu-trigger",
    logoutButton: "[data-testid='logout'], .logout, .btn-logout",
    loggedInUsername: "[data-testid='username'], .username, .user-name",
    sidebar: "[data-testid='sidebar'], .sidebar, .main-sidebar",
    sidebarToggle: "[data-testid='sidebar-toggle'], .sidebar-toggle",
    sidebarCollapse: "[data-testid='sidebar-collapse'], .sidebar-collapse",
    sidebarExpand: "[data-testid='sidebar-expand'], .sidebar-expand"
  };

  constructor(private readonly page: Page, actions: Actions) {
    this.actions = actions;
  }

  // -----------------------------
  // USER MENU
  // -----------------------------
  async openUserMenu(): Promise<void> {
    await this.actions.click(this.locators.userMenuTrigger);
  }

  async logout(): Promise<void> {
    await this.openUserMenu();
    await this.actions.click(this.locators.logoutButton);
  }

  async getLoggedInUsername(): Promise<string> {
    return await this.actions.getText(this.locators.loggedInUsername);
  }

  async isUserMenuOpen(): Promise<boolean> {
    return await this.actions.isVisible(this.locators.userMenu);
  }

  // -----------------------------
  // SIDEBAR
  // -----------------------------
  async collapseSidebar(): Promise<void> {
    const isExpanded = await this.isSidebarExpanded();
    if (isExpanded) {
      await this.actions.click(this.locators.sidebarCollapse);
    }
  }

  async expandSidebar(): Promise<void> {
    const isExpanded = await this.isSidebarExpanded();
    if (!isExpanded) {
      await this.actions.click(this.locators.sidebarExpand);
    }
  }

  async toggleSidebar(): Promise<void> {
    await this.actions.click(this.locators.sidebarToggle);
  }

  async isSidebarExpanded(): Promise<boolean> {
    // Check if sidebar has expanded class or is visible
    const sidebar = this.page.locator(this.locators.sidebar);
    const classList = await sidebar.getAttribute('class') || '';
    return classList.includes('expanded') || classList.includes('open') ||
           await sidebar.isVisible();
  }

  async isSidebarCollapsed(): Promise<boolean> {
    return !(await this.isSidebarExpanded());
  }

  // -----------------------------
  // LAYOUT STATE
  // -----------------------------
  async waitForLayoutReady(): Promise<void> {
    await this.actions.waitForElement(this.locators.sidebar);
    await this.actions.waitForNetworkIdle();
  }

  async getSidebarWidth(): Promise<number> {
    const sidebar = this.page.locator(this.locators.sidebar);
    const boundingBox = await sidebar.boundingBox();
    return boundingBox?.width || 0;
  }

  // -----------------------------
  // RESPONSIVE BEHAVIORS
  // -----------------------------
  async hideSidebarOnMobile(): Promise<void> {
    // For mobile viewports, ensure sidebar is hidden
    const viewport = this.page.viewportSize();
    if (viewport && viewport.width < 768) {
      await this.collapseSidebar();
    }
  }

  async showSidebarOnDesktop(): Promise<void> {
    // For desktop viewports, ensure sidebar is shown
    const viewport = this.page.viewportSize();
    if (viewport && viewport.width >= 768) {
      await this.expandSidebar();
    }
  }
}