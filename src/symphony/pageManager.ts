import { Page } from '@playwright/test';

// 👉 Import only what you actually use (add gradually)
import { LoginPage } from '../symphony/modules/pages/login.page';
import { DashboardPage } from '../symphony/modules/pages/dashboard.page';
import { LeavePage } from '../symphony/modules/pages/leave.page';
import { LoginWorkflow } from '../symphony/workflows/loginWorkflow';
import { LeaveWorkflow } from '../symphony/workflows/leaveWorkflow';

export class PageManager {
  constructor(private readonly page: Page) {}

  
  /**
   * Pages are lazily initialized when accessed for the first time. 
   * This allows us to avoid unnecessary page object creation and only create what we need during a test run.
   */
  private _loginPage?: LoginPage;
  private _dashboardPage?: DashboardPage;
  private _leavePage?: LeavePage;

  get loginPage(): LoginPage {
    return (this._loginPage ??= new LoginPage(this.page));
  }

  get dashboardPage(): DashboardPage {
    return (this._dashboardPage ??= new DashboardPage(this.page));
  }

  get leavePage(): LeavePage {
    return (this._leavePage ??= new LeavePage(this.page));
  }

  /**
   * workflows are lazily initialized when accessed for the first time. 
   * This allows us to avoid unnecessary workflow object creation and only create what we need during a test run.
   * Note: workflows can use the pages via this.pageManager.pageName, so they will get the same instance of the page when accessed via the workflow or directly from the page manager.
   */
  private _loginWorkflow?: LoginWorkflow;
  private _leaveWorkflow?: LeaveWorkflow;

  get loginWorkflow(): LoginWorkflow {
    return (this._loginWorkflow ??= new LoginWorkflow(this.page));
  }

  get leaveWorkflow(): LeaveWorkflow {
    return (this._leaveWorkflow ??= new LeaveWorkflow(this.page));
  }

}