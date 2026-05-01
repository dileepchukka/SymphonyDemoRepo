# Symphony Demo Framework

A modern, scalable Playwright-based automation framework for the Symphony application. This framework follows an advanced **Page Object Model (POM)** architecture with clear separation of concerns, reusable components, and structured test workflows.

## 📋 Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Setup & Installation](#setup--installation)
- [Running Tests](#running-tests)

---

## 🎯 Overview

**Symphony Demo Framework** is a comprehensive end-to-end automation testing framework designed for testing the Symphony web application. It leverages:

- **Playwright** for reliable cross-browser testing
- **TypeScript** for type-safe, maintainable code
- **Advanced POM** pattern with layered architecture
- **Modular components** for reusable UI interactions
- **Test data management** with Faker.js
- **Workflow-based testing** for complex user scenarios
- **Environment-based configuration** for multi-environment testing
- **Azure Pipelines** for CI/CD automation

---

## 🏗️ Architecture

The framework follows a **5-layer architecture** ensuring clean code and maximum reusability:

```
┌─────────────────────────────────────────────────┐
│              TEST SPECS (@Smoke, @Regression)   │
├─────────────────────────────────────────────────┤
│            WORKFLOWS (Business Logic)            │
├─────────────────────────────────────────────────┤
│        PAGE OBJECTS (Page Actions)      │
├─────────────────────────────────────────────────┤
│    LOCATORS + COMPONENTS (UI Elements)          │
├─────────────────────────────────────────────────┤
│  CORE (BasePage, Actions, Sessions, Fixtures)  │
└─────────────────────────────────────────────────┘
```

### Layer Breakdown:

1. **Core Layer** (`/core`)
   - `basePage.ts` - Base class with navigation, wait, and utility methods
   - `actions.ts` - Reusable UI interaction methods (click, fill, select, verify, etc.)
   - `globalSetup.ts` - Pre-test setup (environment configuration, session initialization)
   - `globalTeardown.ts` - Post-test cleanup

2. **Locators + Components Layer** (`/src/symphony/modules` & `/utils/components`)
   - **Locators** - Page-specific element selectors using multiple strategies (role-based, CSS, XPath)
   - **Components** - Reusable UI components (CommonComponent, LayoutComponent, NavigationComponent)

3. **Page Objects Layer** (`/src/symphony/modules`)
   - Page classes extend `BasePage`
   - Encapsulate page-specific interactions
   - Combine locators + actions for domain-specific operations

4. **Workflows Layer** (`/src/symphony/workflows`)
   - High-level business logic orchestrating multiple page interactions
   - Example: Login workflow, Admin workflow,Template workflow, Assessment
   - Represent complete user journeys

5. **Tests Layer** (`/src/symphony/tests`)
   - Test specifications using custom fixtures
   - Tagged with `@Smoke`, `@Regression`, and role-based tags (`@Admin`, `@Member`)
   - Leverage workflows for complex scenarios

---

## 📁 Project Structure

```
SymphonyDemoFramework/
│
├── core/                               # Core framework components
│   ├── actions.ts                     # Reusable UI interactions
│   ├── basePage.ts                    # Base page class
│   ├── globalSetup.ts                 # Pre-test setup
│   └── globalTeardown.ts              # Post-test cleanup
│
├── src/symphony/
│   ├── modules/                       # Feature modules
│   │   ├── admin/                     # Admin feature
│   │   │   ├── clients/
│   │   │   │   ├── admin.clients.locator.ts
│   │   │   │   └── admin.clients.page.ts
│   │   │   ├── dashboard/
│   │   │   └── users/
│   │   ├── assessment/                # Assessment feature
│   │   │   ├── appointments/
│   │   │   └── dashboard/
│   │   ├── auth/                      # Authentication
│   │   │   ├── login.locator.ts
│   │   │   └── login.page.ts
│   │   └── template/                  # Template feature
│   │       ├── dashboard/
│   │       ├── newTemplate/
│   │       └── templateConfiguration/
│   │
│   ├── testData/                      # Test data management
│   │   ├── factory.ts                 # Data factory with Faker
│   │   ├── staticTestData.ts          # Static test data
│   │   └── types.ts                   # TypeScript data types
│   │
│   ├── tests/                         # Test specifications
│   │   ├── admin/
│   │   ├── assessments/
│   │   ├── auth/
│   │   └── template/
│   │
│   └── workflows/                     # Business logic workflows
│       ├── admin/
│       ├── assessment/
│       ├── auth/
│       └── template/
│
├── utils/
│   ├── components/                    # Reusable UI components
│   │   ├── common.component.ts       # Common element interactions
│   │   ├── layout.component.ts       # Layout interactions
│   │   └── navigation.component.ts   # Navigation interactions
│   ├── constants/                     # Application constants
│   ├── fixtures/                      # Playwright fixtures
│   │   ├── base.fixture.ts           # Combined fixture composition
│   │   ├── loggedInPage.fixture.ts   # Logged-in session fixture
│   │   └── pageManager.fixture.ts    # Page manager fixture
│   ├── managers/
│   │   ├── pageManager.ts            # Page object orchestrator
│   │   └── sessionManager.ts         # Session/authentication management
│   └── report/                        # Test reporting utilities
│
├── config/
│   └── userConfig.ts                  # User credentials & env config
│
├── environment/                       # Environment-specific configs
│   ├── .env.qa
│   ├── .env.staging
│   └── .env.prod
│
├── storage/                           # Session storage (cookies, tokens)
│
├── test-results/                      # Test execution results
│
├── playwright-report/                 # HTML test reports
│
├── playwright.config.ts               # Playwright configuration
├── tsconfig.json                      # TypeScript configuration
├── package.json                       # Dependencies & scripts
└── azure-pipelines.yml               # CI/CD pipeline configuration
```

---

## 🚀 Setup & Installation

### Prerequisites

- **Node.js** >= 18.x
- **npm** or **yarn**
- **Git**

### Installation Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd SymphonyDemoFramework
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Install Playwright browsers**
   ```bash
   npx playwright install --with-deps
   ```

4. **Configure environment variables**
   - Copy `.env.qa` template from `environment/` directory
   - Update with your test environment credentials
   ```bash
   # environment/.env.qa
   BASE_URL=https://qa-app.symphony.com
   ADMIN_EMAIL=admin@symphony.com
   ADMIN_PASSWORD=password123
   MEMBER_EMAIL=member@symphony.com
   MEMBER_PASSWORD=password123
   ```

---

## 🧪 Running Tests

### Run All Tests
```bash
npx playwright test
```

### Run Tests by Tag

**Smoke Tests for Admin Users:**
```bash
npm run smoke:admin
```

**Regression Tests for Admin Users:**
```bash
npm run regression:admin
```

**Smoke Tests for Member Users:**
```bash
npm run smoke:member
```

**Regression Tests for Member Users:**
```bash
npm run regression:member
```

### Run Tests by Feature
```bash
npx playwright test --grep "auth"        # Authentication tests
npx playwright test --grep "admin"       # Admin feature tests
npx playwright test --grep "assessment"  # Assessment tests
```

### Run Tests in Headed Mode
```bash
npx playwright test --headed
```

### Run Single Test File
```bash
npx playwright test src/symphony/tests/auth/login.spec.ts
```

### Debug Tests
```bash
npx playwright test --debug
```

### View Test Report
```bash
npx playwright show-report