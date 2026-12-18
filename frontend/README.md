# 🌱 CropDeal Frontend — Complete Architecture & Developer Guide

Welcome to the **CropDeal Frontend** documentation. This web application is a direct farmer-to-dealer agricultural marketplace built with modern **Angular (v22)**, styled using **Bootstrap 5** and **Tailwind CSS**, and connected to a backend of **Spring Cloud Microservices** via an **API Gateway**.

---

## 📑 Table of Contents
1. [Project Overview](#1-project-overview)
2. [Architecture & System Flow](#2-architecture--system-flow)
3. [Folder Structure](#3-folder-structure)
4. [Technologies & Tools Used](#4-technologies--tools-used)
5. [Key Modern Angular Techniques](#5-key-modern-angular-techniques)
6. [User Journeys & Workflow](#6-user-journeys--workflow)
7. [Beginner's Learning Concepts Explained](#7-beginners-learning-concepts-explained)
8. [Step-by-Step Running & Testing Guide](#8-step-by-step-running--testing-guide)

---

## 1. Project Overview

**CropDeal** removes middlemen from agricultural trade by enabling:
* **Farmers** to publish crop harvests with custom pricing, manage listings, and receive verified payment receipts.
* **Dealers** to search and filter real-time produce nationwide, initiate online checkout (Razorpay), and download purchase invoices.
* **Admins** to manage user accounts (Farmers, Dealers, Admins), monitor platform trading volume, view **all** invoices and receipts across all users, and export CSV trading reports.

---

## 2. Architecture & System Flow

### High-Level Architecture
The frontend is a decoupled **Single Page Application (SPA)** that communicates only through the **API Gateway** on port `8080`. The gateway validates authentication tokens and forwards requests to the appropriate downstream microservice using Eureka service discovery
```mermaid
flowchart TD
    subgraph Client ["Client Browser (Angular App - Port 4200)"]
        UI["Angular SPA<br/>(Components, Signals, Services)"]
        PROXY["Angular Dev Proxy<br/>(proxy.conf.json)"]
        UI -->|"/api/**"| PROXY
    end

    subgraph Backend ["Backend Microservices"]
        GW["API Gateway<br/>(Port 8080)"]
        EUREKA[("Eureka Registry<br/>(Port 8761)")]
        
        USER_SVC["user-service<br/>(Port 8081)"]
        CROP_SVC["crop-service<br/>(Port 8082)"]
        TXN_SVC["transaction-service<br/>(Port 8083)"]
        REPORT_SVC["reporting-service<br/>(Port 8084)"]
    end

    subgraph External ["External Services"]
        RZP["Razorpay Payment Gateway"]
    end

    PROXY -->|"HTTP / REST"| GW
    GW -.->|"Discovery"| EUREKA
    GW -->|"Routes & Enriches Headers"| USER_SVC
    GW -->|"Routes & Enriches Headers"| CROP_SVC
    GW -->|"Routes & Enriches Headers"| TXN_SVC
    GW -->|"Routes & Enriches Headers"| REPORT_SVC
    TXN_SVC -->|"Payment Links"| RZP
```

---

## 3. Folder Structure

All frontend code is cleanly organized inside the `frontend/` directory:

```
frontend/
├── proxy.conf.json                   # Reverse proxy configuration to Gateway (8080)
├── angular.json                      # Angular CLI project configuration & build budgets
├── package.json                      # Dependencies and scripts (npm start, npm run build)
├── src/
│   ├── index.html                    # Single HTML host page
│   ├── main.ts                       # Angular bootstrap entry point
│   ├── styles.css                    # Global styling (Bootstrap, Icons & Tailwind CSS)
│   ├── environments/
│   │   └── environment.ts            # API base URL configuration (/api)
│   └── app/
│       ├── app.config.ts             # Application configuration (Router, HttpClient, Interceptors)
│       ├── app.routes.ts             # Route definitions with lazy loading & role guards
│       ├── app.ts / app.html         # Main shell layout (Navbar + Outlet + Footer + Toasts)
│       ├── core/                     # Core business logic, models, services & guards
│       │   ├── guards/
│       │   │   └── auth.guard.ts     # authGuard and roleGuard
│       │   ├── interceptors/
│       │   │   └── auth.interceptor.ts # Attaches JWT token & catches 401/403/0 errors
│       │   ├── models/
│       │   │   ├── auth.model.ts     # UserRole, LoginRequest, RegisterRequest, AuthResponse
│       │   │   ├── user.model.ts     # UserProfileDto, BankDetailsDto
│       │   │   ├── crop.model.ts     # CropRequest, CropResponse, CropStatus
│       │   │   ├── transaction.model.ts # TransactionResponse, PaymentMethod
│       │   │   └── reporting.model.ts   # Invoice, Receipt, AdminReportResponse
│       │   └── services/
│       │       ├── auth.service.ts   # Login, register, signal state, localStorage
│       │       ├── user.service.ts   # Profile and bank details operations
│       │       ├── crop.service.ts   # Crop CRUD & search operations
│       │       ├── transaction.service.ts # Deal initiation & payment callbacks
│       │       ├── reporting.service.ts   # Invoices, receipts & admin CSV export
│       │       └── toast.service.ts  # Notification toast service
│       ├── shared/                   # Shared reusable UI components
│       │   └── components/
│       │       ├── navbar/           # Role-aware responsive navigation header
│       │       ├── footer/           # Global platform footer
│       │       └── toast/            # Floating toast message alerts
│       └── features/                 # Page-level smart components
│           ├── home/                 # Landing page
│           ├── auth/                 # Login & Registration pages
│           ├── profile/              # User profile & mandatory bank details form
│           ├── crops/                # Marketplace & Farmer crop manager
│           ├── dealer/               # Dealer purchase orders & invoices
│           ├── farmer/               # Farmer sales settlements & receipts
│           ├── payment/              # Razorpay redirect callback verification
│           └── admin/                # User directory & platform reports
```

---

## 4. Technologies & Tools Used

| Tool / Technology | Version / Type | Role in Project |
| :--- | :--- | :--- |
| **Angular** | `v22.2.0` | Latest modern Angular utilizing Standalone Components and Signals. |
| **TypeScript** | `~6.0.0` | Static typing, interface contracts matching backend DTOs. |
| **Bootstrap** | `^5.3.8` | Responsive grid, form controls, tables, buttons, and clean cards. |
| **Bootstrap Icons** | `^1.13.2` | Clean icons for statuses, navigation links, and document actions. |
| **Tailwind CSS** | `^4.3.4` | Modern utility classes for clean spacing, typography, and flexbox alignment. |
| **RxJS** | `~7.8.0` | Asynchronous streams (`Observable`, `tap`, `catchError`) for HTTP requests. |
| **Angular Dev Proxy** | Node.js proxy | Bypasses browser CORS errors during local development. |

---

## 5. Key Modern Angular Techniques

### 1. Standalone Components
No bloated `NgModule` files. Every component declares its own dependencies via `imports: [CommonModule, FormsModule, RouterModule]`, making each component independent and fast to load.

### 2. Angular Signals for Reactive State
Instead of manually managing complex subscriptions for simple UI state, Angular Signals (`signal()`, `computed()`) are used:
```typescript
// auth.service.ts
currentUser = signal<AuthResponse | null>(this.loadUserFromStorage());
isLoggedIn = computed(() => !!this.currentUser());
userRole = computed(() => this.currentUser()?.role || null);
```
When `currentUser` changes, any component or template reading `authService.userRole()` updates automatically.

### 3. Functional HTTP Interceptor
[`auth.interceptor.ts`](file:///c:/Users/ydineshi/OneDrive%20-%20Capgemini/Desktop/crop-deal/frontend/src/app/core/interceptors/auth.interceptor.ts) automatically attaches the JWT token to every outgoing request:
```typescript
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const token = inject(AuthService).getToken();
  if (token) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }
  return next(req).pipe(
    catchError((error) => {
      if (error.status === 401) { /* auto-logout */ }
      return throwError(() => error);
    })
  );
};
```

### 4. Functional Route Guards
Protects routes so that:
* Unauthenticated users are redirected to `/login`.
* Farmers cannot access Admin directories.
* Admins and Dealers cannot access Farmer-only pages (`/farmer/crops`, `/farmer/sales`).

```typescript
// auth.guard.ts
export const roleGuard = (allowedRoles: UserRole[]): CanActivateFn => {
  return () => {
    const auth = inject(AuthService);
    return auth.isLoggedIn() && auth.hasRole(allowedRoles);
  };
};
```

### 5. Reverse Dev Proxy (`proxy.conf.json`)
Solves CORS (Cross-Origin Resource Sharing) completely:
```json
{
  "/api": {
    "target": "http://localhost:8080",
    "secure": false,
    "changeOrigin": true
  }
}
```
In the browser, requests are sent to `http://localhost:4200/api/...` (Same-Origin). The Angular development server proxies the request to `http://localhost:8080/api/...` via Node.js behind the scenes.

---

## 6. User Journeys & Workflow

```mermaid
sequenceDiagram
    autonumber
    actor Farmer
    actor Dealer
    actor Admin
    participant Gateway as API Gateway (8080)
    participant UI as Angular Frontend (4200)

    Note over Farmer, UI: 1. Registration & Setup
    Farmer->>UI: Registers with role "FARMER"
    Farmer->>UI: Adds Bank Account Details (Mandatory for deals)
    
    Note over Farmer, UI: 2. Crop Listing
    Farmer->>UI: Publishes "Basmati Rice" (₹3,000, 50 units)
    UI->>Gateway: POST /api/crops
    Gateway-->>UI: Crop created with status "AVAILABLE"

    Note over Dealer, UI: 3. Discovery & Purchase
    Dealer->>UI: Registers with role "DEALER" and adds Bank Details
    Dealer->>UI: Browses Marketplace and clicks "Buy Now"
    Dealer->>UI: Selects payment method (UPI / Card / NetBanking)
    UI->>Gateway: POST /api/transactions
    Gateway-->>UI: Transaction initiated + Razorpay link generated
    Dealer->>UI: Completes payment (or simulates success)
    Gateway-->>UI: Crop status updated to "SOLD"

    Note over Dealer, Farmer: 4. Automated Financial Documents
    Dealer->>UI: Opens "My Orders & Invoices" -> Views/Prints Invoice
    Farmer->>UI: Opens "Sales Receipts" -> Views/Prints Settlement Receipt

    Note over Admin, UI: 5. Platform Oversight
    Admin->>UI: Logs in with role "ADMIN"
    Admin->>UI: Opens "Invoices, Receipts & Reports"
    Admin->>UI: Inspects ALL invoices of all dealers
    Admin->>UI: Inspects ALL receipts of all farmers
    Admin->>UI: Exports entire trading history to CSV
```

---

## 7. Beginner's Learning Concepts Explained

### A. What is a Single Page Application (SPA)?
In traditional web apps, clicking a link causes the browser to reload an entire HTML page from the server. In an Angular SPA:
* The browser loads `index.html` only **once**.
* When you click a link (e.g., `/crops` or `/profile`), Angular's client-side Router swaps the component inside `<router-outlet>` instantaneously without any page reload.

### B. What is JWT (JSON Web Token)?
When you log in successfully, `user-service` creates a signed token containing your `userId`, `email`, and `role`. 
* It is stored in `localStorage`.
* With every subsequent request, the `authInterceptor` sends it in the `Authorization: Bearer <token>` header.
* Downstream services use this to verify your identity without querying the database for authentication every time.

### C. Why did the "Failed to Fetch" (CORS) error happen?
Web browsers follow the **Same-Origin Policy**: JavaScript running on `http://localhost:4200` is forbidden from reading responses from `http://localhost:8080` unless the server sends explicit permission headers (`Access-Control-Allow-Origin`). 
By configuring `proxy.conf.json`, requests go to `http://localhost:4200/api/...` (same origin), completely eliminating CORS restrictions during local development.

### D. Signals vs Observables: When to use which?
* **Observables (`HttpClient`)**: Best for async events that emit data over time, like an HTTP request that completes once or an event stream.
* **Signals (`signal()`, `computed()`)**: Best for synchronous UI state (e.g. `isLoggedIn`, `currentUser`, active modal states). Signals are lightweight, intuitive, and don't require manual unsubscriptions.

---

## 8. Step-by-Step Running & Testing Guide

### Prerequisites
* Java 17+ and MySQL running for the backend microservices.
* Node.js (v20+) and npm.

### Step 1: Start Backend Services
Make sure the backend microservices are running in the following order:
1. `eureka-server` (Port `8761`)
2. `api-gateway` (Port `8080`)
3. `user-service` (Port `8081`)
4. `crop-service` (Port `8082`)
5. `transaction-service` (Port `8083`)
6. `reporting-service` (Port `8084`)

### Step 2: Start Frontend Application
1. Open a terminal and navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Start the development server (pre-configured with dev proxy):
   ```bash
   npm start
   ```
3. Open your browser at:
   ```
   http://localhost:4200
   ```

### Step 3: Test All Roles

#### Testing as a Farmer:
1. Go to **Register** (`/register`) $\rightarrow$ Select role **Farmer**.
2. Go to **Profile** $\rightarrow$ Enter Bank Account Number & IFSC (Required for payouts).
3. Go to **My Crops** (`/farmer/crops`) $\rightarrow$ Click **"Add New Crop"** and enter details.
4. View the crop listed in the **Crop Marketplace** (`/crops`).

#### Testing as a Dealer:
1. Open a private/incognito window or logout.
2. Register as a **Dealer**.
3. Go to **Profile** $\rightarrow$ Enter Bank Account Number & IFSC (Required for purchase validation).
4. Go to **Crop Marketplace** $\rightarrow$ Click **"Buy Now"** on the listed crop.
5. Select payment method $\rightarrow$ Click **"Proceed to Pay"** $\rightarrow$ Click **"Simulate Payment Success"**.
6. Go to **My Orders & Invoices** (`/dealer/orders`) $\rightarrow$ Click **"View Invoice"** and print it!

#### Testing as an Admin:
1. Register with role **Admin**.
2. Go to **Users** (`/admin/users`) $\rightarrow$ Toggle user account statuses (`Active` / `Suspend`) or delete accounts.
3. Go to **Invoices, Receipts & Reports** (`/admin/reports`):
   * Switch to the **All Invoices** tab to inspect all purchases.
   * Switch to the **All Receipts** tab to inspect all farmer payouts.
   * Click **"Export CSV Report"** to download the platform report file.
