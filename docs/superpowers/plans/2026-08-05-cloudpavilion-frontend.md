# CloudPavilion Frontend Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Build and publish a standalone React frontend for the CloudPavilion family-library API.

**Architecture:** Vite + React + TypeScript with React Router, a typed fetch client, auth/family context, focused page hooks, Tailwind v4-style CSS variables, GSAP motion, and Recharts. The app runs against the existing Django API through `VITE_API_BASE_URL`.

**Tech Stack:** React 19, TypeScript, Vite, React Router, GSAP, `@gsap/react`, Recharts, Vitest, Testing Library, ESLint.

---

### Task 1: Bootstrap the frontend workspace

**Files:**
- Create: `package.json`, `tsconfig*.json`, `vite.config.ts`, `index.html`
- Create: `src/main.tsx`, `src/App.tsx`, `src/vite-env.d.ts`
- Create: `.env.example`, `.gitignore`, `README.md`

- [ ] **Step 1:** Create the Vite TypeScript runtime and scripts for dev, build, lint, and test.
- [ ] **Step 2:** Add the API base URL and root application shell.
- [ ] **Step 3:** Run `npm install`, `npm run build`, and `npm run lint`.

### Task 2: Implement API, authentication, family context, and routing

**Files:**
- Create: `src/lib/api.ts`, `src/lib/types.ts`, `src/lib/storage.ts`
- Create: `src/context/AuthContext.tsx`, `src/context/FamilyContext.tsx`
- Create: `src/components/ProtectedRoute.tsx`, `src/components/AppShell.tsx`
- Create: `src/pages/LoginPage.tsx`, `src/pages/NotFoundPage.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1:** Define the response types used by the MVP screens and a typed request helper.
- [ ] **Step 2:** Implement token refresh, logout, local persistence, and family-header injection.
- [ ] **Step 3:** Add protected routes and family switching without making requests when no family is selected.
- [ ] **Step 4:** Add login and session-expiry tests.

### Task 3: Build the dashboard visual system and motion

**Files:**
- Create: `src/styles.css`, `src/components/SectionHeading.tsx`, `src/components/BookCover.tsx`, `src/components/MetricCard.tsx`, `src/components/Toast.tsx`
- Create: `src/pages/DashboardPage.tsx`
- Modify: `src/App.tsx`

- [ ] **Step 1:** Implement the deep ink, paper, terracotta theme and responsive shell.
- [ ] **Step 2:** Add the cinematic hero, exact 12x4 dense Bento layout, inline image heading, horizontal accordion, and recommendation carousel.
- [ ] **Step 3:** Add GSAP scrubbed text and image scale/fade scroll behavior with reduced-motion fallback.
- [ ] **Step 4:** Verify headings, button contrast, grid density, and mobile collapse.

### Task 4: Implement catalog and lending workflows

**Files:**
- Create: `src/components/BookCard.tsx`, `src/components/ActionButton.tsx`, `src/components/EmptyState.tsx`
- Create: `src/pages/CatalogPage.tsx`, `src/pages/BookDetailPage.tsx`, `src/pages/LoansPage.tsx`, `src/pages/ReservationsPage.tsx`

- [ ] **Step 1:** Connect catalog search and book detail data to `books`, `book-copies`, and `comments`.
- [ ] **Step 2:** Connect checkout, return, renew, reservation, and cancellation actions with disabled pending states.
- [ ] **Step 3:** Add responsive catalog, loan, and reservation empty/error states.
- [ ] **Step 4:** Add workflow tests using mocked API calls.

### Task 5: Implement notifications, reports, settings, and final verification

**Files:**
- Create: `src/pages/NotificationsPage.tsx`, `src/pages/ReportsPage.tsx`, `src/pages/SettingsPage.tsx`
- Create: `src/components/ChartCard.tsx`, `src/test/setup.ts`, `src/test/*.test.tsx`
- Modify: `package.json`, `README.md`

- [ ] **Step 1:** Connect notification list and mark-read actions.
- [ ] **Step 2:** Render annual monthly/category charts and recommendations.
- [ ] **Step 3:** Render family members and role information in settings.
- [ ] **Step 4:** Run `npm run lint`, `npm test -- --run`, and `npm run build`.
- [ ] **Step 5:** Initialize Git, create `Kylinlixd/CloudPavilion-Frontend`, commit, and push `main`.
