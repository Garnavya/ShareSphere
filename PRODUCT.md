# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Community Borrowers & Lenders (Campus & Neighborhood Members):** Single-account peers who list underused items (power tools, cameras, textbooks, camping gear, event equipment) and borrow items nearby for short periods, either free or at a daily rate with refundable deposit.
- **Crowdsourced Delivery Partners:** Verified campus/neighborhood peers who claim pickup and drop-off tasks and earn micro-fees coordinating outbound and return deliveries.
- **Platform Administrators:** Moderators who verify delivery partners, review reported items/disputes, manage accounts, and monitor platform audit logs.

## Product Purpose

ShareSphere is a hyper-local peer-to-peer borrowing, lending, and delivery coordination web platform (*"Share More. Own Less. Connect Better."*). It replaces informal word-of-mouth borrowing with searchable listings, date-conflict prevention, transparent booking approvals, self-pickup or delivery-partner fulfillment, OTP-verified handovers, condition photo logs, and post-loan reviews.

## Positioning

Unlike general buy/sell classifieds or commercial e-commerce storefronts, ShareSphere treats temporary peer access as a first-class symmetrical workflow: one account lets members both lend and borrow, enforces date-overlap locks on acceptance, and verifies physical custody transitions via 6-digit handover OTPs and condition records.

## Operating Context

- Desktop and mobile web browsers (campus students on phones during handovers/deliveries; borrowers and admins on laptops/desktops).
- Frontend: React 18 + Vite + Tailwind CSS (`client/`).
- Backend: Node.js + Express REST API (`server/`) with MySQL 8.0 / Prisma schema ready and an in-memory seeded store for rapid local development and automated Jest testing.

## Capabilities and Constraints

- **Core Lifecycle:** `PENDING` → `AWAITING_HANDOVER` → `ACTIVE` → `RETURN_REQUESTED` → `RETURNED` → `COMPLETED` (plus `REJECTED` / `CANCELLED`).
- **Fulfillment Modes:** `SELF_PICKUP` and `DELIVERY` (creates separate outbound and return delivery tasks for `DELIVERY_PARTNER`).
- **Seeded Demo Accounts:** Admin (`admin@sharesphere.local`), Lender (`priya@sharesphere.local`), Borrower (`arjun@sharesphere.local`), Delivery Partner (`rohan@sharesphere.local`), all using `Password123!` in local demo mode.
- **Privacy & Safety:** Approximate location on public catalog cards; exact contact/address details shared with booking participants; real payment gateway settlement and live GPS tracking are explicitly deferred/simulated.

## Brand Commitments

- **Name & Tagline:** ShareSphere — *Share More. Own Less. Connect Better.*
- **Voice:** Plain, trustworthy, community-oriented, free of backend implementation jargon in user-facing copy.
- **Currency & Locale:** INR (`₹`) for daily rates and refundable deposits in seeded campus data.

## Evidence on Hand

- Seeded items in `server/src/data/store.js` (Bosch Cordless Drill, Sony Alpha A6400 Camera, Database System Concepts textbook) with Unsplash photography.
- Project documentation in `README.md`, `ShareSphere_Project_Blueprint.md`, and `docs/srs/README.md`.

## Product Principles

1. **Both sides, one account:** Switching between borrowing and lending must feel effortless without separate accounts.
2. **Trust through clarity:** Show exact dates, total fees, deposits, and handover codes clearly before and during every exchange.
3. **Prevent conflicts early:** Validate dates and re-check overlaps before confirming bookings so two peers never arrive for the same item.
4. **Mobile-ready handovers:** Delivery partners and peers verify OTPs on the move, so every primary action must work cleanly on a 390px phone screen.

## Accessibility & Inclusion

- Target WCAG 2.1 AA contrast (≥ 4.5:1 body text), keyboard-operable controls, visible focus rings, bound form labels, and `prefers-reduced-motion` support.
