# ModernMart — Single-Page Checkout

**ModernMart** is a single-page online store checkout application in Indian Rupees (`₹`), featuring 6 fixed-price products in a catalog grid, a sticky right-hand cart & checkout panel (plus top-right live cart summary), validation with input preservation, duplicate-order protection, automated Playwright browser tests, and documented manual test results.

## Features
- **ModernMart Storefront & Products (INR):** 6 fixed-price products (`Tote Bag` `₹799.00`, `Coffee Mug` `₹349.50`, `Desk Lamp` `₹1,499.00`, `Wireless Charger` `₹1,299.00`, `Water Bottle` `₹649.00`, `Notebook` `₹299.00`), calculated internally in integer paise and formatted with `en-IN` Rupee grouping.
- **Right-Corner Cart & Interactive Controls:** Sticky right-side cart & checkout panel paired with a top-right header cart badge; add items, increment/decrement quantities, type quantities directly, or remove items with immediate line total and order total updates.
- **Validation & State Preservation:** Blocks checkout if the cart is empty and/or `Full Name` is blank/whitespace, displays an accessible `role="alert"` message, and preserves entered form values and cart items.
- **Single Confirmation & Double-Click Guard:** Generates one ModernMart order reference (`MM-XXXXXXXX`) and disables further submission once an order is placed.

## Project Structure
- `index.html`, `styles.css`, `app.js` — ModernMart checkout UI and client-side state logic
- `server.js` — Zero-dependency Node static server on `http://127.0.0.1:4173`
- `playwright.config.js` — Playwright configuration (auto-starts `server.js`)
- `tests/checkout.spec.js` — 3 automated end-to-end browser checks
- `TEST_PLAN.md` — Risk-prioritized test plan, automated results, and manual test evidence
- `evidence/` — Screenshots captured during manual browser verification

## Prerequisites
- **Node.js** 18+ and **npm**

## Setup
```bash
npm install
npx playwright install chromium
```

## Run the App Locally
```bash
npm start
```
Then open `http://127.0.0.1:4173` in your browser.

## Run Automated Browser Tests
```bash
npm test
```
Optional commands:
- `npm run test:headed` — Watch the checks execute in a visible Chromium window
- `npm run test:report` — Open the HTML test report

## Manual Browser Test Steps
1. **Empty Cart Check:**
   - Open `http://127.0.0.1:4173` with `₹0.00` in the cart.
   - Type a name into **Full Name** and click **Place Order**.
   - Verify the empty-cart validation alert appears, your typed name is preserved, and no confirmation box appears.
2. **Rapid Double-Click Check:**
   - Refresh the page, add items to the cart, enter a name, and rapidly double-click **Place Order**.
   - Verify only one confirmation box and one `MM-XXXXXXXX` reference appear, and the button switches to disabled (`Order Placed`).

See [TEST_PLAN.md](TEST_PLAN.md) for full test results and screenshots.
