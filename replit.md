# Vestifirm - Financial Portfolio Tracker

## Overview

Vestifirm is an invitation-only financial portfolio tracking application designed for managing deposits, withdrawals, trades, and investments with comprehensive analytics. The platform employs a role-based access control system (admin, manager, user, invitee) with invitation code-based registration and referral tracking capabilities.

The application serves as a data-intensive financial dashboard system that prioritizes clear information hierarchy, professional aesthetics, and enterprise-grade reliability for tracking personal and managed portfolios.

## User Preferences

Preferred communication style: Simple, everyday language.

## Recent Changes (October 30, 2025)

### Backend Implementation - ✅ COMPLETE
All backend features have been implemented and tested end-to-end:

1. **Authentication System** - Email/password authentication with session management
   - POST /api/auth/check-code - Validates invitation codes
   - POST /api/auth/signin - User login (email + password only, no code required)
   - POST /api/auth/signup - New user registration (requires valid invitation code)
   - GET /api/auth/me - Get current authenticated user
   - POST /api/auth/signout - Destroy session
   - ✅ Fixed critical bug: signin no longer requires invitation code (users can sign in with email/password even after their invitation code expires)

2. **User Management** - Admin/Manager controls
   - GET /api/users - List all users
   - PATCH /api/users/:id/status - Approve/reject invitees

3. **Invitation Code Management** - Admin/Manager controls
   - GET /api/invitation-codes - List all codes
   - POST /api/invitation-codes - Create new codes with role assignment

4. **Portfolio Management** - User portfolios
   - GET /api/portfolios - Get user's portfolios
   - POST /api/portfolios - Create new portfolio

5. **Transaction Management** - Financial operations
   - GET /api/transactions - Get user's transactions (admin/manager see all)
   - POST /api/transactions - Record deposits, withdrawals, trades

6. **Trade Symbols** - Stock/asset management
   - GET /api/trade-symbols - List all trade symbols
   - POST /api/trade-symbols - Add new symbols (admin/manager only)
   - DELETE /api/trade-symbols/:id - Remove symbols

7. **Referral System** - User referral tracking
   - GET /api/referrals - Get user's referrals
   - POST /api/referrals - Track new referrals

8. **App Settings** - System configuration
   - GET /api/settings - Get app settings (public)
   - PATCH /api/settings - Update settings (admin only)

9. **Analytics** - Metrics and insights
   - GET /api/analytics/platform - Platform-wide metrics (admin/manager)
   - GET /api/analytics/user - Personal portfolio analytics
   - GET /api/analytics/trends - User transaction trends with volume and balance data
   - GET /api/analytics/financials - Admin platform financial metrics with per-user summaries (admin only)

### Frontend Integration - ✅ COMPLETE
- Frontend successfully connected to backend API
- React Query integration for data fetching and mutations
- Session-based authentication working correctly
- Toast notifications for user feedback
- Landing page → Invitation code validation → Signin/Signup → Dashboard flow tested

### Database Seeding
Default credentials for testing:
- Email: admin@vestifirm.com
- Password: admin123
- Invitation Code: ADMIN2025
- Role: admin

Additional invitation codes:
- MANAGER2025 (manager role, 10 uses)
- USER2025 (user role, 50 uses)
- INVITEE2025 (invitee role, 100 uses)

Sample trade symbols: AAPL, GOOGL, MSFT, TSLA, AMZN

### Dashboard Implementation - ✅ COMPLETE
All role-based dashboards have been implemented and tested:

1. **Admin/Manager Dashboard (AdminDashboard.tsx)**
   - User management table with approve/reject functionality for pending invitees
   - Invitation code management: view existing codes, create new codes with role selection
   - Platform analytics: total users, active users, pending users, total transactions, volume, AUM
   - Loading states for analytics data to prevent misleading zero values
   - Tab-based navigation between Overview, Users, and Invitation Codes

2. **User Dashboard (UserDashboard.tsx)**
   - Portfolio overview with current balance, deposits, withdrawals, and trades metrics
   - Recent transaction history (last 5 transactions)
   - Create transaction form (deposits, withdrawals, trades)
   - Balance calculation uses analytics.currentBalance with fallback to latest transaction
   - Proper error handling and toast notifications

3. **All Transactions Page (AllTransactions.tsx)**
   - Dedicated full transaction history view accessible via sidebar navigation
   - Shows all transactions sorted by date (newest first)
   - Transaction details: type, amount, symbol, description, date, balance after
   - Accessible to all authenticated user roles

4. **Referral Dashboard (ReferralDashboard.tsx)**
   - Display personal referral code for users
   - Referral statistics: total referrals, pending, accepted
   - List of all referrals made by the user

5. **Trade Symbols Management (TradeSymbols.tsx)**
   - Admin/Manager only access
   - View all available trade symbols
   - Add new symbols (symbol, name, exchange)
   - Delete existing symbols
   - Real-time updates via React Query cache invalidation

6. **App Settings (AdminSettings.tsx)**
   - Admin only access
   - Update app branding: name, tagline, description
   - Contact information: email, phone
   - Logo upload support (not yet implemented)

7. **Trends Analytics (TrendsPage.tsx)**
   - Accessible to all authenticated user roles
   - Transaction Volume Chart: Bar chart showing transaction count over time
   - Balance Progression Chart: Line chart displaying portfolio balance history
   - Uses Recharts for data visualization
   - Real-time data from /api/analytics/trends endpoint

8. **Platform Financials (FinancialsPage.tsx)**
   - Admin only access
   - Platform-wide financial metrics: Total AUM, Deposits, Withdrawals, Platform PNL, Revenue
   - User financial table with sortable columns: User, Balance, Deposits, Withdrawals, Trades, PNL
   - CSV export functionality for financial data
   - Revenue breakdown by fee type
   - Uses /api/analytics/financials endpoint

### Test Results
End-to-end comprehensive testing: ✅ PASSED (October 30, 2025)
- Admin login and dashboard: ✅ Working
- User management (approve/reject): ✅ Working
- Invitation code creation: ✅ Working
- Trade symbol CRUD operations: ✅ Working (added NVDA successfully)
- App settings updates: ✅ Working (admin only)
- User login and portfolio dashboard: ✅ Working
- Transaction creation (deposits): ✅ Working with correct balance calculation
- Referral tracking: ✅ Working
- Navigation between all pages: ✅ Working
- Manager role access restrictions: ✅ Working (cannot access Settings)
- All API endpoints returning correct data: ✅ Verified
- Toast notifications for user feedback: ✅ Working
- Real-time cache invalidation: ✅ Working
- Trends page charts (volume and balance): ✅ Working
- Admin financials page with metrics and user table: ✅ Working
- CSV export functionality: ✅ Working (downloads vestifirm-financials-YYYY-MM-DD.csv)
- Table sorting by column headers: ✅ Working (tested with Balance column)

Critical bug fixes:
- Fixed transaction routing: "Transactions" page now renders AllTransactions component
- Fixed balance calculation: Now uses analytics.currentBalance instead of transactions[0]
- Added loading states to AdminDashboard analytics to prevent showing zero values during load
- Fixed financial metrics calculation: Transactions are now sorted by date descending before deriving currentBalance to ensure accurate PNL calculations

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server
- TanStack Query (React Query) for server state management and data fetching
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for styling with custom design tokens

**Design System:**
- Follows Carbon Design System principles adapted for financial applications
- IBM Plex Sans as primary typeface, IBM Plex Mono for financial figures
- Custom color tokens using CSS variables (HSL-based) for theme support
- Spacing system based on Tailwind's scale (2, 4, 6, 8, 12, 16 units)
- "New York" style variant from shadcn/ui

**State Management:**
- Client-side state managed through React hooks
- Server state cached and synchronized via React Query
- Session-based authentication state
- No global state management library (Redux/Zustand) - relies on component state and React Query

**Routing:**
- Client-side routing handled through conditional rendering in App.tsx
- Single-page application with state-based navigation (landing, signin, signup, dashboard)
- Role-based view rendering (different dashboards for admin/manager/user/invitee)

### Backend Architecture

**Framework & Runtime:**
- Express.js server running on Node.js
- TypeScript for type safety across the stack
- ES Modules (type: "module") throughout

**Database Layer:**
- PostgreSQL as the primary database (via Neon serverless)
- Drizzle ORM for type-safe database queries and migrations
- WebSocket connections for serverless database access
- Schema-first approach with shared types between client and server

**Session Management:**
- Express-session with in-memory store (MemoryStore)
- HTTP-only cookies for session tokens
- 7-day session expiration
- CSRF protection through SameSite cookie policy

**Authentication & Authorization:**
- bcrypt for password hashing (10 salt rounds)
- Role-based middleware (requireAuth, requireRole)
- Invitation code system for controlled user registration
- Session-based authentication (no JWT)

**API Design:**
- RESTful endpoints with conventional HTTP methods
- JSON request/response format
- Centralized error handling
- Request logging middleware with timing metrics

### Data Model

**Core Entities:**

1. **Users** - User accounts with role-based permissions
   - Roles: admin, manager, user, invitee
   - Status: active, pending, rejected
   - Referral code tracking and points system

2. **Invitation Codes** - Controlled registration system
   - Usage limits (maxUses/currentUses)
   - Status tracking (active, expired, depleted)
   - Role assignment on registration
   - Optional expiration dates

3. **Portfolios** - User investment portfolios
   - User ownership relationship
   - Portfolio-level tracking

4. **Transactions** - Financial activity records
   - Types: deposit, withdrawal, trade
   - Associated portfolio and user
   - Trade symbols for stock/asset transactions

5. **Trade Symbols** - Stock/asset reference data
   - Symbol, name, exchange information

6. **Referrals** - User referral tracking
   - Referrer-referee relationships
   - Status and points tracking

7. **App Settings** - System-wide configuration
   - Application branding and contact information

**Database Schema Characteristics:**
- UUID primary keys (gen_random_uuid())
- Timestamps for audit trails (createdAt)
- Foreign key relationships with cascading behavior
- Drizzle Zod schemas for runtime validation

### Build & Deployment

**Development Mode:**
- Vite dev server with HMR (Hot Module Replacement)
- Express server with automatic TypeScript compilation (tsx)
- Concurrent client and server development
- Replit-specific plugins for development banner and error overlay

**Production Build:**
- Vite builds client assets to dist/public
- esbuild bundles server code to dist/index.js
- Static file serving from Express in production
- Environment-based configuration (NODE_ENV)

**Database Migrations:**
- Drizzle Kit for schema migrations
- Migration files stored in ./migrations directory
- Push-based deployment (db:push script)

## External Dependencies

**Database:**
- Neon Serverless PostgreSQL (via @neondatabase/serverless)
- WebSocket-based connection pooling
- DATABASE_URL environment variable for connection string

**UI Component Library:**
- Radix UI primitives for accessible component foundations
- 25+ Radix UI packages for dialogs, dropdowns, tooltips, etc.
- Recharts for data visualization (portfolio charts)
- Lucide React for iconography

**Authentication & Security:**
- bcrypt for password hashing
- express-session for session management
- connect-pg-simple for PostgreSQL session storage (installed but not actively used - using MemoryStore)

**Development Tools:**
- TypeScript for type checking
- Vite plugins: @replit/vite-plugin-runtime-error-modal, @replit/vite-plugin-cartographer, @replit/vite-plugin-dev-banner
- Drizzle Kit for database migrations

**Styling:**
- Tailwind CSS with PostCSS
- class-variance-authority for component variants
- clsx and tailwind-merge for className composition

**Form Handling:**
- React Hook Form (@hookform/resolvers)
- Zod for schema validation (drizzle-zod integration)

**Third-Party Services:**
- Google Fonts (IBM Plex Sans, IBM Plex Mono)
- No payment processing, email services, or cloud storage integrations currently configured

**Environment Variables Required:**
- DATABASE_URL - Neon PostgreSQL connection string
- SESSION_SECRET - Session encryption key (defaults to development value)
- NODE_ENV - Environment mode (development/production)