// core/pageManager.ts
import { Page } from '@playwright/test';

// Core
import { Actions } from '@core/actions';

// Components
import { CommonComponent } from '@components/common.component';
import { LayoutComponent } from '@components/layout.component';
import { NavigationComponent } from '@components/navigation.component';

// ---------- AUTH ----------
import { LoginLocators } from '@modules/auth/login.locator';
import { LoginPage } from '@modules/auth/login.page';
import { LoginWorkflow } from '@workflows/auth/login.workflow';


export class PageManager {
  constructor(public readonly page: Page) {}

  // =====================================================
  // ACTIONS
  // =====================================================
  private _actions?: Actions;
  get actions(): Actions {
    return (this._actions ??= new Actions(this.page));
  }

  // =====================================================
  // COMPONENTS
  // =====================================================
  private _common?: CommonComponent;
  get common(): CommonComponent {
    return (this._common ??= new CommonComponent(this.page, this.actions));
  }

  private _layout?: LayoutComponent;
  get layout(): LayoutComponent {
    return (this._layout ??= new LayoutComponent(this.page, this.actions));
  }

  private _navigation?: NavigationComponent;
  get navigation(): NavigationComponent {
    return (this._navigation ??= new NavigationComponent(this.page, this.actions));
  }

  // =====================================================
  // AUTH - LOGIN
  // =====================================================
  private _loginLocators?: LoginLocators;
  get loginLocators(): LoginLocators {
    return (this._loginLocators ??= new LoginLocators(this.page));
  }

  private _loginPage?: LoginPage;
  get loginPage(): LoginPage {
    return (this._loginPage ??=
      new LoginPage(this.page, this.actions, this.loginLocators));
  }

  private _loginWorkflow?: LoginWorkflow;
  get loginWorkflow(): LoginWorkflow {
    return (this._loginWorkflow ??= new LoginWorkflow(this));
  }
}