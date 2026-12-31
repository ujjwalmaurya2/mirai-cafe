# Mirai Cafe — Digital Coffee Ordering Ecosystem

> *life’s too short for bad coffee · good vibes, great sips.*

An interactive, mobile-first digital coffee ordering platform built for **Mirai Cafe** — compact, manned specialty coffee kiosks operating inside corporate offices and tech parks.

## Live Demo

- **GitHub Pages:** https://ujjwalmaurya2.github.io/mirai-cafe/
- Use the floating **Demo: Customer / Barista / Admin** pill in the bottom-right corner to switch seamlessly across all three panels.

## Three Connected Panels (Real-Time Shared State)

1. **Customer Website & Ordering PWA** (`/#/`, `/#/order`, `/#/track`, `/#/account`)
   - Editorial brand landing page with continuous hero slideshow framed in **Toasted Oat (`#F1E6AD`)**, frosted glass navigation, real menu & pricing, AI-polished kiosk/bakery photography, and guest feedback.
   - Interactive one-tap **Workplace Kiosk Switcher** (Groww, Euronext, WeWork).
   - Product customisation (size, milk, sugar, extra espresso shots, add-ons), scheduling (Order Now / Schedule Later), simulated checkout, and live 5-stage order tracking.
   - Digital **Buy 9, Get 10th Free** loyalty stamp card & **Mirai Monthly Pass** (20 coffees/month).
   - Installable Progressive Web App (`manifest.webmanifest`, service worker, offline fallback).

2. **Barista / Staff Dashboard** (`/#/barista`)
   - High-speed live queue scoped to the selected office kiosk.
   - Dedicated **Scheduled Orders** view, reward/subscription verification badges, one-tap status progression, and read-only low-stock alerts.

3. **Super Admin SaaS Console** (`/#/admin`)
   - Business overview with live KPIs & Recharts analytics.
   - Multi-location kiosk management, all-location orders with refund stock-restoration rules, menu & recipe editor.
   - **Automatic recipe-level ingredient inventory deduction** (guarded against double deduction — e.g., each completed Spanish Latte deducts 18g Condensed Milk + 18g Chikmagalur Espresso Beans).
   - Subscriptions, loyalty rules, staff management, downloadable demo CSV reports, and in-app broadcast alerts.

## Brand Palette

- Cobalt Blue: `#3656A1`
- Steamed Milk: `#FBFAF6`
- Toasted Oat: `#F1E6AD`
- Espresso Black: `#1A1918`

## Local Development

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

> **Note:** Payments, Web Push notifications, and analytics baselines in this repository are simulated demo data for product presentation.
