# Vestifirm - Financial Portfolio Tracker

## Overview
Vestifirm is an invitation-only financial portfolio tracking application for managing deposits, withdrawals, trades, and investments with comprehensive analytics. It features a role-based access control system (admin, manager, user, invitee) with invitation code-based registration and referral tracking. The platform aims to provide a data-intensive financial dashboard with a clear information hierarchy, professional aesthetics, and enterprise-grade reliability for tracking personal and managed portfolios.

## User Preferences
Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Technology Stack:** React 18, TypeScript, Vite, TanStack Query (React Query), shadcn/ui (built on Radix UI), Tailwind CSS.
- **Design System:** Carbon Design System principles, IBM Plex Sans/Mono fonts, HSL-based custom color tokens, Tailwind spacing scale, "New York" style variant from shadcn/ui.
- **State Management:** Client-side state via React hooks, server state via React Query. Session-based authentication.
- **Routing:** Client-side routing with conditional rendering in `App.tsx` for role-based views.

### Backend Architecture
- **Framework & Runtime:** Express.js, Node.js, TypeScript, ES Modules.
- **Database Layer:** PostgreSQL (Neon serverless), Drizzle ORM, WebSocket connections for database access, schema-first approach.
- **Session Management:** Express-session with in-memory store, HTTP-only cookies, 7-day expiration, CSRF protection.
- **Authentication & Authorization:** bcrypt for password hashing, role-based middleware, invitation code system, session-based authentication.
- **API Design:** RESTful, JSON format, centralized error handling, request logging.

### Data Model
**Core Entities:** Users (admin, manager, user, invitee roles), Invitation Codes (usage limits, expiration), Portfolios, Transactions (deposit, withdrawal, trade types), Trade Symbols, Referrals, and App Settings (branding).
**Database Schema:** UUID primary keys, timestamps, foreign key relationships, Drizzle Zod schemas for validation.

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