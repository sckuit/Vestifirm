# Vestifirm - Financial Portfolio Tracker

## Overview
Vestifirm is an invitation-only financial portfolio tracking application designed for managing deposits, withdrawals, trades, and investments. It offers comprehensive analytics, a robust role-based access control system (admin, manager, user, invitee), and invitation code-based registration with referral tracking. The platform aims to deliver a data-intensive financial dashboard with a clear information hierarchy, professional aesthetics, and enterprise-grade reliability, catering to both personal and managed portfolios. A key feature is the admin-controlled trading activation system, which allows granular control over trading capabilities per user and dynamically adjusts the UI based on trading status, ensuring backend security.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The frontend is built with React 18, TypeScript, and Vite, utilizing TanStack Query for server state management. It employs `shadcn/ui` (built on Radix UI) and Tailwind CSS for a professional, modern aesthetic inspired by the Carbon Design System. The theme system supports both light and dark modes with a custom HSL-based color palette, ensuring WCAG AA compliance (≥4.5:1 contrast ratio for all buttons). Default dark mode is enabled with localStorage persistence. UI elements, such as the dashboard, dynamically adjust their layout based on user permissions, like trading enablement. Navigation uses a bidirectional hash-based routing system where URL hash changes sync with component state via event listeners.

### Backend Architecture
The backend is powered by Express.js and Node.js with TypeScript and ES Modules. PostgreSQL (Neon serverless) is used for the database, managed with Drizzle ORM. Session management is handled by `express-session` with HTTP-only cookies and CSRF protection. Authentication and authorization are role-based, using bcrypt for password hashing and an invitation code system. The API is RESTful, uses JSON, and includes centralized error handling and request logging. A dedicated trading activation endpoint allows admins to toggle user trading capabilities, with server-side validation ensuring security.

### Data Model
Key entities include Users (with roles: admin, manager, user, invitee), Invitation Codes, Portfolios, Transactions (deposits, withdrawals, trades with pending/approved/rejected statuses), Trade Symbols, Referrals, and App Settings. The database schema uses UUID primary keys, timestamps, and foreign key relationships, with Drizzle Zod schemas for validation. All non-admin created transactions are subject to an approval workflow, starting as "pending" and only affecting balances and analytics upon admin/manager approval. Trading positions are aggregated and viewable in a detailed modal, showing complete trade history per symbol. Transactions also include a `fundingSource` field for trade requests, allowing users to specify "Use Existing Balance" or "New Deposit".

### System Design Choices
- **UI/UX:** Professional financial theme with a blue primary color and slate-tinted neutrals. WCAG AA compliant color tokens across light and dark modes. Dynamic UI adjustments (e.g., hiding trading-related elements when disabled).
- **Trading Activation:** Trading is disabled by default and controlled by admins via the User Management page (dedicated Trading column with toggle buttons). This feature completely hides trading UI elements from disabled users and is enforced by backend security.
- **User Portfolio View:** Admins and managers can click on any user row in the Financials page to view that user's complete portfolio (metrics, transactions, chart, positions). Includes dedicated backend endpoints for user-specific analytics and transactions with proper permission checks.
- **Transaction Visibility:** Transaction rows across the application feature status badges (approved, pending, rejected) and are clickable to open a detailed modal with comprehensive information.
- **Analytics:** Real-time, dynamic calculation of all metrics from the PostgreSQL database, including approved and pending amounts for deposits, withdrawals, and trades.
- **Data Integrity:** Server-side validation for trade amounts and balances, never trusting client-supplied values.

## External Dependencies

-   **Database:** Neon Serverless PostgreSQL (`@neondatabase/serverless`)
-   **UI Components:** Radix UI, Recharts (data visualization), Lucide React (icons)
-   **Authentication & Security:** `bcrypt`, `express-session`
-   **Styling:** Tailwind CSS, `class-variance-authority`, `clsx`, `tailwind-merge`
-   **Form Handling & Validation:** React Hook Form, Zod
-   **Fonts:** Google Fonts (IBM Plex Sans, IBM Plex Mono)