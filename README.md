# The-Daily-Tokri — Client (`Next.js` Frontend)

Frontend web application for **The-Daily-Tokri** online grocery storefront and admin console, built with Next.js App Router and TypeScript.

## Tech Stack

- **Framework:** Next.js 16 (App Router) + React 19 + TypeScript 5
- **Styling & UI:** Tailwind CSS v4, theme tokens (`src/app/globals.css`), shadcn/ui (`Radix UI` primitives + `class-variance-authority`), `lucide-react`, `sonner`
- **Server State:** `@tanstack/react-query` v5
- **Client State:** `zustand` (persisted auth, shop, and theme preferences)
- **Forms & Validation:** `react-hook-form`, `@hookform/resolvers`, `zod` v4

## Getting Started

### 1. Environment Variables

Copy `.env.example` to `.env` and configure the backend API URL (including global prefix):

```bash
cp .env.example .env
```

```env
# Backend API base URL (including global prefix, e.g. /api/v1)
NEXT_PUBLIC_API_URL=http://localhost:4000/api/v1
```

> All `process.env` reads are centralized in `src/lib/config.ts` (supports `NEXT_PUBLIC_API_URL` or fallback `NEXT_PUBLIC_BASE_URL`).

### 2. Install & Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Available Scripts

| Script | Command | Description |
|---|---|---|
| `dev` | `next dev` | Start development server |
| `build` | `next build` | Production build and type check |
| `start` | `next start` | Run production server |
| `lint` | `eslint` | Run ESLint |

## Project Structure

```text
src/
├── app/
│   ├── (auth)/              # Auth pages (login, register, verify-email, forgot-password, reset-password)
│   ├── (customer)/          # Customer-protected routes (addresses, cart, checkout, orders)
│   ├── admin/               # Admin-protected routes (dashboard, categories, products, inventory, orders, customers, banners, theme)
│   ├── shop/                # Public catalog & product browsing
│   ├── providers/           # QueryClient, Toaster, AuthSync, ThemeSync
│   ├── globals.css          # Theme CSS variables & Tailwind v4 tokens
│   ├── layout.tsx           # Root layout & Geist fonts
│   └── page.tsx             # Public storefront homepage
├── components/
│   ├── ui/                  # shadcn/ui primitives (badge, button, card, dialog, input, label, select, skeleton, table)
│   ├── shared/              # Reusable project components (AuthGuard, InputField, Pagination, StatusBadge, ConfirmDialog, etc.)
│   ├── admin/               # AdminShell & admin layout helpers
│   └── customer/            # SiteHeader, PromotionalBanners, FeaturedCategoriesSection
├── services/                # Domain API layers (<domain>/{index.ts, types.ts, queries.ts, mutations.ts})
├── modules/zod/             # Zod form validation schemas & inferred types
├── stores/                  # Zustand stores (auth-store, shop-store, theme-preference-store)
├── hooks/                   # Custom hooks (use-active-theme, use-debounce, use-prevent-autofill)
└── lib/
    ├── api.ts               # Centralized API_ENDPOINTS & ADMIN_API_ENDPOINTS
    ├── config.ts            # Environment configuration
    ├── networking/request.ts # Typed fetch wrapper + ApiError handling
    ├── routes/routes.ts     # Centralized client routes (publicRoutes, customerRoutes, adminRoutes)
    └── themes.ts            # Storefront theme definitions
```

## Current Feature Status

### Public & Authentication
- **Homepage (`/`)**: Hero banner, promotional banners, featured categories, store highlights
- **Shop (`/shop`)**: Category tree sidebar, search, price & storage type filters, sorting, pagination, product detail dialog, add to cart
- **Auth (`/login`, `/register`, `/verify-email`, `/forgot-password`, `/reset-password`)**: Complete RHF + Zod forms connected to auth services

### Customer Features (`(customer)/`, guarded by `AuthGuard expectedRole="CUSTOMER"`)
- **Completed:**
  - **Address Book (`/addresses`)**: List, create, edit, delete, and set default address
  - **Shopping Cart (`/cart`)**: View cart items, increment/decrement quantities, remove item, clear cart, totals summary
- **Pending (Placeholder `EmptyState`):**
  - **Checkout (`/checkout`)**: Order creation & mock payment flow
  - **My Orders (`/orders`)**: Order history, detail (`/orders/[id]`), and order cancellation

### Admin Features (`admin/`, guarded by `AuthGuard expectedRole="ADMIN"`)
- **Completed:**
  - **Categories (`/admin/categories`)**: Table & tree views, CRUD, filters, category image upload/delete
  - **Products (`/admin/products`)**: Product CRUD, filters, pagination, multi-image management dialog
  - **Inventory & Batches (`/admin/inventory`)**: Create inventory, stock adjustments, low-stock threshold updates, batches dialog, transaction ledger dialog
  - **Banners (`/admin/banners`)**: Banner CRUD, active toggle, image replacement
  - **Theme (`/admin/theme`)**: Preview and activate storefront event/non-event themes
- **Pending (Placeholder `EmptyState`):**
  - **Dashboard (`/admin/dashboard`)**: Store overview and KPIs
  - **Orders (`/admin/orders`)**: Order list, status transitions, detail (`/admin/orders/[id]`), cancel/refund
  - **Customers (`/admin/customers`)**: Customer directory and activate/deactivate status controls

## Conventions & Guidelines

1. **Design Consistency:** Use semantic theme tokens from `src/app/globals.css` (never hardcode hex/RGB colors or arbitrary pixel spacing).
2. **UI Components:** Prefer shadcn/ui primitives in `src/components/ui/` and reusable wrappers in `src/components/shared/`.
3. **API & Routing:** Never hardcode URLs or paths in components — use `API_ENDPOINTS` / `ADMIN_API_ENDPOINTS` from `src/lib/api.ts` and route helpers from `src/lib/routes/routes.ts`.
4. **Data Fetching:** Components call TanStack Query hooks from `src/services/<domain>/` rather than calling `fetch` directly.
5. **Project Docs:** See [../final-year-project/README.md](../final-year-project/README.md) for business logic, architecture, API reference, and roadmap details.
