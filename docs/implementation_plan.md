# Fix Navigation, Auth UI, and Build Pipeline

## Overview

Two groups of fixes, then the build pipeline:
1. **Marketing pages** — shared Navbar with auth-aware buttons (logged in → show avatar + Dashboard link; logged out → show Log in / Get Started)
2. **Dashboard** — show real user info, add logout, create Settings + Billing sub-pages
3. **Build pipeline** — connect to Gemini API

---

## Part A: Shared Auth-Aware Navbar

#### [NEW] `components/MarketingNavbar.tsx`
A shared, session-aware navbar component used across **all** marketing pages:
- Uses `useSession()` from NextAuth
- **Logged out** → "Log in" opens auth modal or links to `/auth/signin`, "Get Started" opens auth modal
- **Logged in** → Shows user avatar + name, "Dashboard" link, "Sign Out" button
- Accepts `activeLink` prop to highlight current page

#### [MODIFY] Marketing pages
Remove inline Navbar from `pricing/page.tsx`, `build/page.tsx`, `integrations/page.tsx`, `enterprise/page.tsx` — use shared `<MarketingNavbar />`

---

## Part B: Dashboard Auth & Missing Pages

#### [MODIFY] `dashboard/layout.tsx`
- Use `useSession()` to show real user name, avatar, and email
- Add **Sign Out** button
- Fix sidebar link for Billing → `/dashboard/billing`
- Protected: redirect to `/auth/signin` if not logged in

#### [NEW] `dashboard/settings/page.tsx`
Settings page with Profile, Preferences, and Danger Zone sections.

#### [NEW] `dashboard/billing/page.tsx`
Billing page showing current plan, credit usage, and upgrade CTA.

---

## Part C: AI Build Pipeline

#### [NEW] `api/build/route.ts`
5-stage Gemini SSE pipeline (Planning → Design → Frontend → Backend → Testing)

#### [MODIFY] `project/new/page.tsx`
Wire to `/api/build` SSE endpoint with live pipeline UI
