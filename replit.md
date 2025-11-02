# Vestifirm - Financial Portfolio Tracker

## Overview
Vestifirm is an invitation-only financial portfolio tracking application for managing deposits, withdrawals, trades, and investments with comprehensive analytics. It features a role-based access control system (admin, manager, user, invitee) with invitation code-based registration and referral tracking. The platform aims to provide a data-intensive financial dashboard with a clear information hierarchy, professional aesthetics, and enterprise-grade reliability for tracking personal and managed portfolios.

## Recent Changes (November 2025)
### Trading Activation System (November 2, 2025)
- **Trading disabled by default** for all users (tradingEnabled = false)
- **Admin-controlled activation**: Only admins can enable/disable trading per user via Users Management page
- **Complete UI hiding**: When trading is disabled, users cannot see:
  - Request Trade button (TradeRequestDialog)
  - Approved Trades metric card
  - Recent Trades section
  - Trading Positions section
  - Available Trading Symbols section
- **Backend security**: Server validates tradingEnabled before accepting any trade requests (returns 403 if disabled)
- **Admin toggle button**: Located in Users Management tab, clearly shows "Enable Trading" or "Disable Trading"
- **Dynamic layout**: Dashboard grid adjusts from 3 columns to 2 columns when Approved Trades card is hidden
- Added tradingEnabled field to users table schema (PostgreSQL)
- Created PATCH /api/users/:id/toggle-trading endpoint (admin-only)
- Updated GET /api/users and GET /api/auth/me to include tradingEnabled field
- **Removed "Trade" option from generic Create Transaction modals**: Trade transactions should only be created via the dedicated "Request Trade" dialog which includes proper trade-specific fields (symbol, quantity, price per share, direction, funding source). The generic transaction modal in UserDashboard and ManagerPortfolio now only offers Deposit and Withdrawal options.

## Recent Changes (November 2025)
### Professional Financial Theme (November 1, 2025)
- **Complete theme redesign** from scratch using modern fintech industry standards
- Inspired by professional financial applications (Stripe, Plaid, modern banking apps)
- **Professional blue primary color** (221 83% 53%) for trust and stability
- **Slate-tinted neutral palette** for sophisticated, modern appearance
- **All token pairings verified WCAG AA compliant (≥4.5:1 contrast):**
  - Primary buttons: 5.0:1 contrast ratio (blue + white text)
  - Muted text: 4.6:1 contrast ratio (medium gray on light surfaces)
  - Body text: 11:1 light mode, 12:1 dark mode
- **Light Mode:** Clean and bright
  - Background: 210 20% 98% (light blue-tinted, almost white)
  - Cards: 0 0% 100% (pure white for elevation)
  - Foreground: 222 47% 11% (very dark slate)
- **Dark Mode:** Sophisticated and eye-friendly
  - Background: 222 47% 11% (true dark slate)
  - Cards: 217 33% 15% (slightly lighter for depth)
  - Foreground: 210 40% 98% (off-white for reduced eye strain)
- Maintains consistent color temperature across both modes
- White cards on light backgrounds, darker cards on dark backgrounds for proper visual hierarchy

### Theme Color Adjustments (November 1, 2025)
- Adjusted light mode to be darker: reduced background lightness from 98% to 88% for softer, less extreme appearance
- Adjusted dark mode to be lighter: increased background lightness from 5% to 18% for more comfortable viewing
- **Inverted dark mode hierarchy**: background is now lighter (24%) than cards (18%), creating recessed card appearance
  - Dark mode structure: background 24% (lightest) → sidebar 20% → cards/popovers 18% (darkest)
  - Borders, inputs, and accents at 32% for proper contrast and visibility
- Increased card shadow intensity in both themes for enhanced depth perception:
  - Light mode shadows: gradient from 0.08 to 0.35 opacity (increased from 0.05-0.25)
  - Dark mode shadows: gradient from 0.25 to 0.5 opacity (balanced increase from original 0.3-0.7)
- Maintained consistent visual hierarchy across all color tokens
- Preserved WCAG AA text contrast ratios while achieving softer overall palette
- Changes apply proportionally to all related variables for cohesive appearance

### Clickable Trading Positions with Position Detail Modal (November 1, 2025)
- Made Trading Positions rows clickable to view detailed trade history per symbol
- Created PositionDetailModal component showing all trades for a specific symbol
- Modal displays: symbol name, summary statistics (total volume, average trade), and complete trade list
- Each trade in modal shows: direction badge, status badge, quantity, price per share, date, total value
- Trade filtering uses all transactions (not just recent) to show complete position history
- Removed "Balance After" field from TransactionDetailModal for cleaner transaction details view

### Transaction Status Visibility and Detail Modal (November 1, 2025)
- Added status badges to all transaction rows for all user types (approved=green, pending=gray, rejected=red)
- Created TransactionDetailModal component showing comprehensive transaction details
- Made all transaction rows clickable to open detail modal with full information
- Modal displays: type, date, status, amount, trade details (symbol, direction, quantity, price), funding source, description, transaction ID
- Extended status badges to UserDashboard Recent Trades section (all trades show green "Approved" badge)
- Made Recent Trades rows clickable to open TransactionDetailModal
- Extended status badges to AdminDashboard Pending Transactions tab (all show gray "Pending" badge)
- Made Pending Transactions rows clickable to open TransactionDetailModal with smart click handler
- Smart click handler prevents modal from opening when clicking approve/reject buttons using event.target.closest('button')
- Verified backend correctly excludes rejected transactions from balance calculations and analytics
- Rejected transactions are displayed but don't affect balance or metrics calculations

## Recent Changes (October 2025)
### Approved and Pending Transaction Breakdowns (October 31, 2025)
- Extended approved/pending display pattern across entire application
- Updated UserDashboard metrics cards to show both approved and pending amounts for deposits, withdrawals, and trades
- Updated FinancialsPage Revenue Breakdown section to show approved and pending breakdowns
- Backend analytics endpoints enhanced to include pending transaction counts and totals
- Consistent UI pattern: approved amounts prominently displayed in colored text, pending amounts shown below separator when present
- Conditional rendering ensures pending sections only appear when pending transactions exist

### Trade Funding Source Feature (October 31, 2025)
- Added funding source selection to trade requests (buy trades only)
- Two funding options: "Use Existing Balance" (default) or "New Deposit"
- Existing balance option validates sufficient funds server-side before submission
- New deposit option creates TWO separate transactions (deposit + trade), both requiring approval
- Server-side security: calculates trade amount from quantity * price, never trusts client-supplied amounts or balances
- Added fundingSource field to transactions schema (nullable, 'existing_balance' | 'new_deposit')
- Frontend shows clear messaging about what will be created and insufficient balance alerts
- Sell trades do not show funding source options (not needed for cash-in transactions)

### Data Integrity and Real-Time Analytics (October 31, 2025)
- Added summary cards to AllTransactions page displaying real-time aggregated totals for deposits, withdrawals, and trades
- Enhanced summary cards to show both approved and pending amounts separately:
  - Approved totals displayed prominently in colored text with transaction counts
  - Pending totals shown conditionally (only when pending count > 0) below a border separator
  - Each card calculates and displays both approved and pending transactions independently
- Removed all hardcoded values from AdminDashboard metrics (replaced "+8.2%" with dynamic user count)
- Verified all dashboard calculations use real database data via analytics endpoints
- All metrics are dynamically calculated from PostgreSQL database with no mock or placeholder data
- Backend analytics endpoints (/api/analytics/user, /api/analytics/platform, /api/analytics/manager) aggregate from actual database queries

### Trade Management System
- Extended transaction schema with trade-specific fields: quantity (numeric), pricePerShare (numeric), direction (buy/sell enum)
- Created dedicated TradeRequestDialog component for submitting trade requests with symbol, quantity, price per share, direction, and description
- Trade requests follow the same approval workflow as other transactions (pending → approved/rejected)
- Trade balance calculations: buy trades reduce cash balance (cash out), sell trades increase cash balance (cash in)
- Added "Request Trade" button to UserDashboard for easy trade submission
- Enhanced AdminDashboard pending transactions tab to display trade-specific details (quantity, price, direction, total value)
- Extended manager role permissions: managers can now approve/reject all pending transactions (not just admin)
- Added "Recent Trades" section in UserDashboard footer showing last 10 individual approved trades with full details (quantity, price, direction, symbol, total value, date)

### Transaction Approval System
- Implemented pending transaction approval workflow for admins and managers
- Added "Pending Transactions" tab in AdminDashboard with approve/reject functionality
- Created API endpoints: GET /api/transactions/pending, PATCH /api/transactions/:id/approve, PATCH /api/transactions/:id/reject
- All non-admin created transactions start with "pending" status
- Only approved transactions affect balance calculations and analytics
- Manager role now has full approval permissions via AdminDashboard access

### User Dashboard Enhancements
- Fixed balance percentage calculation (was hardcoded "+12.5%", now dynamically calculated)
- Added balanceChangePercent to user analytics endpoint (profit/loss relative to net deposits)
- Implemented dashboard footer with four sections:
  - **Stats Cards**: Approved Trades, Pending Transactions, Total Transactions counts
  - **Recent Trades**: Last 10 individual approved trades with quantity, price, direction, symbol, and total value
  - **Positions List**: Aggregated trade data grouped by symbol with total amounts and averages
  - **Available Symbols**: Display of all tradeable symbols from database

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Technology Stack:** React 18, TypeScript, Vite, TanStack Query (React Query), shadcn/ui (built on Radix UI), Tailwind CSS.
- **Design System:** Carbon Design System principles, IBM Plex Sans/Mono fonts, HSL-based custom color tokens, Tailwind spacing scale, "New York" style variant from shadcn/ui.
- **Theme System:** Dark mode enabled by default with custom grayscale palette (50: #F1F3F2 to 950: #0C0E0C), ThemeProvider with localStorage persistence, no-flash loading via useLayoutEffect.
- **Color Palette:** WCAG AA compliant (all buttons ≥4.5:1 contrast), layered visual hierarchy (background 5% → sidebar 10% → cards 14% → inputs 23% → borders 32%), money-themed accent colors (green primary at 26% lightness, gold accent at 60% lightness).
- **State Management:** Client-side state via React hooks, server state via React Query. Session-based authentication.
- **Routing:** Client-side routing with conditional rendering in `App.tsx` for role-based views.

### Backend Architecture
- **Framework & Runtime:** Express.js, Node.js, TypeScript, ES Modules.
- **Database Layer:** PostgreSQL (Neon serverless), Drizzle ORM, WebSocket connections for database access, schema-first approach.
- **Session Management:** Express-session with in-memory store, HTTP-only cookies, 7-day expiration, CSRF protection.
- **Authentication & Authorization:** bcrypt for password hashing, role-based middleware, invitation code system, session-based authentication.
- **API Design:** RESTful, JSON format, centralized error handling, request logging.

### Data Model
**Core Entities:** Users (admin, manager, user, invitee roles), Invitation Codes (usage limits, expiration, uses_left for flexible quota management), Portfolios, Transactions (deposit, withdrawal, trade types with pending/approved/rejected status), Trade Symbols, Referrals, and App Settings (branding).
**Database Schema:** UUID primary keys, timestamps, foreign key relationships, Drizzle Zod schemas for validation. Invitation codes table includes both max_uses/current_uses and uses_left columns for backward compatibility and flexible quota patterns.
**Transaction Approval Workflow:** All transactions created by non-admin users start with "pending" status and require admin approval before affecting balances and analytics. Admin-created transactions are auto-approved.

### Build & Deployment
- **Development:** Vite dev server with HMR, Express server with `tsx`, concurrent client/server development.
- **Production:** Vite builds client assets, esbuild bundles server code, static file serving, environment-based configuration.
- **Database Migrations:** Drizzle Kit for schema migrations.

## External Dependencies

**Database:**
- Neon Serverless PostgreSQL (via `@neondatabase/serverless`)

**UI Component Library:**
- Radix UI primitives
- Recharts (for data visualization)
- Lucide React (for iconography)

**Authentication & Security:**
- `bcrypt` (for password hashing)
- `express-session` (for session management)

**Styling:**
- Tailwind CSS
- `class-variance-authority`
- `clsx`, `tailwind-merge`

**Form Handling:**
- React Hook Form (`@hookform/resolvers`)
- Zod (for schema validation)

**Third-Party Services:**
- Google Fonts (IBM Plex Sans, IBM Plex Mono)

**Environment Variables:**
- `DATABASE_URL`
- `SESSION_SECRET`
- `NODE_ENV`