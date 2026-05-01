import { Page } from "@playwright/test";
import { Actions } from "@core/actions";

/**
 * Common Component - Shared UI widgets and behaviors
 * Contains reusable methods for common UI patterns across the application
 */
export class CommonComponent {
  private readonly actions: Actions;

  // Locators for common UI elements
  private readonly locators = {
    toastMessage: "[data-testid='toast-message'], .toast-message, .notification",
    modalClose: "[data-testid='modal-close'], .modal-close, .close-button",
    confirmYes: "[data-testid='confirm-yes'], .confirm-yes, .btn-yes",
    confirmNo: "[data-testid='confirm-no'], .confirm-no, .btn-no",
    loader: "[data-testid='loader'], .loading, .spinner",
    datePicker: "[data-testid='date-picker'], .date-picker",
    datePickerInput: "[data-testid='date-input'], .date-input",
    paginationNext: "[data-testid='next-page'], .next-page, .pagination-next",
    paginationPrev: "[data-testid='prev-page'], .prev-page, .pagination-prev",
    rowsPerPage: "[data-testid='rows-per-page'], .rows-per-page select",
    currentPage: "[data-testid='current-page'], .current-page",
    addIcon: "[data-testid='add-icon'], .add-icon, .btn-add",
    editIcon: "[data-testid='edit-icon'], .edit-icon, .btn-edit",
    deleteIcon: "[data-testid='delete-icon'], .delete-icon, .btn-delete"
  };

  constructor(private readonly page: Page, actions: Actions) {
    this.actions = actions;
  }

  // -----------------------------
  // TOAST & NOTIFICATIONS
  // -----------------------------
  async getToastMessage(): Promise<string> {
    return await this.actions.getText(this.locators.toastMessage);
  }

  async waitForToastMessage(expectedText?: string): Promise<string> {
    const message = await this.actions.getText(this.locators.toastMessage);
    if (expectedText) {
      await this.actions.expectContainsText(this.locators.toastMessage, expectedText);
    }
    return message;
  }

  // -----------------------------
  // MODALS & DIALOGS
  // -----------------------------
  async closeModal(): Promise<void> {
    await this.actions.click(this.locators.modalClose);
  }

  async confirmYes(): Promise<void> {
    await this.actions.click(this.locators.confirmYes);
  }

  async confirmNo(): Promise<void> {
    await this.actions.click(this.locators.confirmNo);
  }

  // -----------------------------
  // LOADING STATES
  // -----------------------------
  async waitForLoaderGone(timeout: number = 30000): Promise<void> {
    await this.actions.waitForElement(this.locators.loader, { state: "hidden", timeout });
  }

  async isLoaderVisible(): Promise<boolean> {
    return await this.actions.isVisible(this.locators.loader);
  }

  // -----------------------------
  // DATE PICKER
  // -----------------------------
  async selectDate(date: string): Promise<void> {
    await this.openDatePicker();
    // This is a generic implementation - customize based on your date picker
    const dateSelector = `[data-date="${date}"], [aria-label="${date}"]`;
    await this.actions.click(dateSelector);
  }

  async openDatePicker(): Promise<void> {
    await this.actions.click(this.locators.datePicker);
  }

  async setDateInput(date: string): Promise<void> {
    await this.actions.fill(this.locators.datePickerInput, date);
  }

  // -----------------------------
  // PAGINATION
  // -----------------------------
  async nextPage(): Promise<void> {
    await this.actions.click(this.locators.paginationNext);
  }

  async previousPage(): Promise<void> {
    await this.actions.click(this.locators.paginationPrev);
  }

  async setRowsPerPage(value: string): Promise<void> {
    await this.actions.selectByValue(this.locators.rowsPerPage, value);
  }

  async getCurrentPage(): Promise<string> {
    return await this.actions.getText(this.locators.currentPage);
  }

  // -----------------------------
  // COMMON ICONS/ACTIONS
  // -----------------------------
  async clickAddIcon(): Promise<void> {
    await this.actions.click(this.locators.addIcon);
  }

  async clickEditIcon(): Promise<void> {
    await this.actions.click(this.locators.editIcon);
  }

  async clickDeleteIcon(): Promise<void> {
    await this.actions.click(this.locators.deleteIcon);
  }

  // -----------------------------
  // GENERIC HELPERS
  // -----------------------------
  async waitForPageLoad(): Promise<void> {
    await this.actions.waitForNetworkIdle();
    await this.waitForLoaderGone();
  }

  async scrollToTop(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, 0));
  }

  async scrollToBottom(): Promise<void> {
    await this.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  }
}