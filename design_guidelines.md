# Vestifirm Design Guidelines

## Design Approach

**Selected Approach**: Design System - Carbon Design System

**Justification**: Vestifirm is a data-intensive financial application requiring clear information hierarchy, robust data visualization, and enterprise-grade reliability. The dashboard-heavy nature (admin analytics, user portfolios, transaction tracking) combined with the need for precision in financial contexts makes Carbon Design's structured approach ideal.

**Key Design Principles**:
- **Trust through clarity**: Financial applications demand transparency; every metric, chart, and transaction must be instantly comprehensible
- **Data-first hierarchy**: Information architecture prioritizes quick access to critical financial data
- **Professional restraint**: Minimalist aesthetic reinforces credibility and reduces cognitive load
- **Purposeful density**: Dashboards pack information efficiently without feeling cluttered

---

## Typography

**Font Stack**: 
- **Primary**: IBM Plex Sans (via Google Fonts) - clean, technical, professional
- **Monospace**: IBM Plex Mono - for financial figures, codes, transaction IDs

**Type Scale**:
- **Hero/Display**: text-5xl to text-6xl, font-semibold (landing page tagline)
- **Page Headers**: text-3xl to text-4xl, font-semibold (dashboard titles)
- **Section Headers**: text-xl to text-2xl, font-semibold
- **Card Titles**: text-lg, font-medium
- **Body**: text-base, font-normal
- **Metadata/Labels**: text-sm, font-medium (uppercase for labels)
- **Financial Figures**: text-lg to text-3xl, font-semibold, tabular-nums (monospace digits)
- **Captions**: text-xs to text-sm

**Hierarchy Application**:
- Dashboard metrics use large monospace figures with small label text above
- Form labels are uppercase, text-xs, font-semibold with subtle letter-spacing
- Transaction lists alternate between regular body and monospace amounts

---

## Layout System

**Spacing Primitives**: Tailwind units of **2, 4, 6, 8, 12, 16** for consistent rhythm
- **Micro spacing**: p-2, gap-2 (component internal padding)
- **Standard spacing**: p-4, gap-4, m-4 (cards, form fields)
- **Section spacing**: p-6, py-8 (between card sections)
- **Container spacing**: p-8, py-12 (page containers, modal padding)
- **Page spacing**: py-16 (major section breaks)

**Grid Structure**:
- **Landing Page**: Single-column centered layout (max-w-md for invitation form)
- **Dashboard Layout**: Sidebar navigation (w-64 fixed) + main content area
- **Dashboard Grids**: 
  - Admin metrics: grid-cols-1 md:grid-cols-2 lg:grid-cols-4 (stat cards)
  - User portfolio cards: grid-cols-1 lg:grid-cols-2 xl:grid-cols-3
  - Transaction tables: Full-width responsive tables with horizontal scroll on mobile
- **Forms**: Single column (max-w-2xl) for clarity

**Container Strategy**:
- Landing page: max-w-7xl, centered with generous horizontal padding (px-8)
- Dashboard content: Full-width with px-8 py-6 content padding
- Modals/Forms: max-w-lg to max-w-2xl depending on content complexity

---

## Component Library

### Navigation
**Top Navigation Bar** (Dashboard):
- Fixed height (h-16), full-width with logo left, user menu right
- App name/logo, breadcrumb trail for deep navigation
- User avatar dropdown with role badge (Admin/Manager/User)

**Sidebar Navigation**:
- Fixed left sidebar (w-64) with icon + label menu items
- Grouped sections: Dashboard, Portfolio, Transactions, Referrals (Users only), Admin (Admin/Manager only)
- Active state: subtle highlight with border-l-4 accent
- Collapsible on mobile (slide-in drawer)

### Cards & Panels
**Metric Cards** (Admin/User Dashboards):
- Rounded corners (rounded-lg), subtle border, p-6 padding
- Structure: Small label (uppercase text-xs), large figure (text-3xl font-semibold), delta indicator (text-sm with arrow icon)
- Grid layout for multiple metrics

**Transaction Cards/Table**:
- Table format: alternating row subtle backgrounds, hover states
- Columns: Date, Type, Symbol/Asset, Amount, Balance
- Responsive: stacked cards on mobile, table on desktop (lg:table)
- Monospace for amounts, right-aligned

**Portfolio Composition Cards**:
- Chart/visualization at top, breakdown list below
- Compact spacing (gap-4) for efficient information density

### Forms & Inputs
**Form Fields**:
- Label above input: text-sm font-medium, mb-2
- Input styling: border rounded-md, px-4 py-2.5, focus ring
- Helper text below: text-xs
- Error states: border-red with error text
- Consistent height (h-11 for inputs, h-12 for buttons)

**Invitation Code Input** (Landing):
- Large, centered input field (text-lg, p-4)
- Single-field form with prominent submit button below

**Admin Settings Form**:
- Structured sections with headers (text-xl font-semibold, mb-6)
- Logo upload: Drag-drop zone with preview
- Text inputs for app name, taglines, contact info
- Two-column layout on desktop (grid-cols-2 gap-6)

### Buttons
**Primary Actions**: Solid background, rounded-md, px-6 py-2.5, text-sm font-semibold
**Secondary Actions**: Bordered variant, same sizing
**Icon Buttons**: Square (w-10 h-10), rounded-md, icon centered
**Dashboard Action Buttons**: Small variant (px-4 py-2, text-sm) for inline actions

**Button on Image**: When buttons overlay images (e.g., hero sections), apply backdrop-blur-sm with semi-transparent background

### Data Visualization
**Charts** (User/Admin Dashboards):
- Line charts for portfolio growth over time
- Donut charts for asset allocation
- Bar charts for transaction volume
- Use Chart.js or Recharts library
- Charts contained in cards with title, legend, and time range selector

**Status Indicators**:
- Invitation codes: Badge components showing Active/Used/Expired
- User validation status: Pending/Approved/Rejected badges
- Transaction types: Color-coded badges (subtle, not bright)

### Modals & Overlays
**Invitation Code Generation Modal**:
- Centered overlay (max-w-md), rounded-lg, p-8
- Form to create code with user role selection
- Generated code displayed in monospace with copy button

**Referral Dashboard Modal**:
- Larger modal (max-w-2xl) with referral statistics
- Points balance, conversion rate, referral list table

### Admin-Specific Components
**User Management Table**:
- Sortable columns, search filter, role badges
- Action buttons: Approve/Reject for Invitees, Edit role
- Pagination for large lists

**Settings Panel**:
- Tabbed interface: App Settings, User Management, Trade Symbols
- Each tab full-width with structured form sections

---

## Images

**Landing Page Hero**:
- **No large hero image** - Vestifirm's landing is minimalistic by design
- Small logo/brand mark centered above tagline (max-w-24 to max-w-32)
- Clean, uncluttered focus on invitation code entry

**Dashboard Elements**:
- **User Avatars**: Circular (w-10 h-10 for nav, w-8 h-8 for lists), fallback to initials
- **Empty States**: Subtle illustration or icon (max-w-48, centered) when no data exists
- **App Logo/Icon**: Admin settings allow upload; displayed in top nav (h-8 to h-10)

**Iconography**:
- Use **Heroicons** (outline variant) via CDN throughout application
- Icon size: w-5 h-5 for inline, w-6 h-6 for buttons, w-8 h-8 for feature indicators
- Financial icons: TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight for deltas
- Navigation: ChartBarIcon, CreditCardIcon, UsersIcon, CogIcon, etc.

---

## Page-Specific Layouts

### Landing Page
- Full viewport centered content (min-h-screen flex items-center justify-center)
- Vertical stack: Logo mark → Tagline (text-4xl font-semibold) → Invitation code form (mt-12)
- Form: Single input + submit button, compact (max-w-sm)
- Footer: Minimal text link (Contact, About) at bottom

### User Dashboard
- Grid of 4 metric cards at top (portfolio value, total deposits, total withdrawals, active investments)
- Below: Two-column layout on desktop: Portfolio composition chart (left, col-span-2/3) + Recent transactions (right, col-span-1/3)
- Transaction history table full-width at bottom

### Admin Dashboard
- Platform metrics in 4-column grid (total users, total transactions, platform AUM, active referrals)
- Below: Three tabs (Users, Codes, Analytics)
- Charts showing user growth, transaction volume over time

### Referral System (User Only)
- Dedicated page or expandable section in user dashboard
- Top: Generate referral code button + points balance card
- Middle: Referral statistics (conversions, pending, total points)
- Bottom: Referral history table (code, created date, status, points earned)

---

**Design Execution Note**: Every component should feel purposeful and data-focused. Avoid decorative elements that don't serve the financial tracking function. The contrast between the minimalist landing and the information-rich dashboard should be dramatic but cohesive through consistent typography and spacing systems.