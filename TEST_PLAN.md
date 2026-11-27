# ModernMart Checkout Test Plan & Results

## 1. Scope & Environment
- **Application Under Test:** ModernMart Single-Page Checkout (`index.html`, `styles.css`, `app.js`, served by `server.js`)
- **Products Under Test (INR):**
  - `Tote Bag` — `₹799.00`
  - `Coffee Mug` — `₹349.50`
  - `Desk Lamp` — `₹1,499.00`
  - `Wireless Charger` — `₹1,299.00`
  - `Water Bottle` — `₹649.00`
  - `Notebook` — `₹299.00`
- **Test Environment:** Windows, Node.js `v22.14.0`, Playwright (`@playwright/test` `^1.52.0`), Chromium (`127.0.0.1:4173`)

---

## 2. Risk-Prioritized Test Plan

| Priority | Risk Area | Why It Matters | Verification Method |
| --- | --- | --- | --- |
| **P0 (High)** | Incorrect line total or order total math | Charging the wrong Rupee amount or suffering floating-point drift erodes customer trust | Automated (`TC-03`) |
| **P0 (High)** | Duplicate order confirmations on double-click | Rapid double-clicking could trigger two separate orders and reference IDs | Manual (`MT-02`) + Automated state lock check (`TC-01`) |
| **P1 (Medium)** | Checkout allowed with missing required field | Orders without a customer name cannot be fulfilled | Automated (`TC-02`) |
| **P1 (Medium)** | Checkout allowed with empty cart or input lost on error | Empty orders should be blocked with clear guidance while preserving typed form data | Manual (`MT-01`) |
| **P2 (Low)** | Quantity boundary & removal updates | Decrementing, typing a quantity, or removing an item must keep Rupee totals accurate | Automated (`TC-03`) |

---

## 3. Automated Browser Test Results (`tests/checkout.spec.js`)

Command executed: `npm test` (`playwright test`)  
Result: **3 passed (4.0s)**

| Test ID | Scenario | Assertions Verified | Status |
| --- | --- | --- | --- |
| **TC-01** | Successful checkout produces confirmation | Clean initial `₹0.00` total; adding `Tote Bag` sets `₹799.00`; entering `Aarav Sharma` and clicking `Place Order` displays 1 confirmation card with `Order Confirmed`, `Aarav Sharma`, reference matching `/^MM-[A-Z0-9]{8}$/`, total `₹799.00`, no error alert, and disabled submit button. | **PASS** |
| **TC-02** | Missing required name blocks checkout | Adding `Coffee Mug` sets `₹349.50`; clicking `Place Order` with blank `Full Name` displays `role="alert"` containing `Full Name is required`, keeps confirmation hidden, and preserves cart item and `₹349.50` total. | **PASS** |
| **TC-03** | Quantity change updates exact total | Adding both items yields `₹1,148.50`; incrementing Tote Bag to `2` yields `₹1,598.00` line / `₹1,947.50` total; setting Mug to `3` yields `₹1,048.50` line / `₹2,646.50` total; decrementing Tote Bag to `1` yields `₹799.00` line / `₹1,847.50` total; removing Mug hides its row and updates total to `₹799.00`. | **PASS** |

---

## 4. Manual Browser Test Results

| Test ID | Scenario | Steps | Expected Result | Actual Result | Status | Evidence |
| --- | --- | --- | --- | --- | --- | --- |
| **MT-01** | Empty cart checkout | 1. Open ModernMart with an empty cart (`₹0.00`).<br>2. Enter `Aarav Sharma` in **Full Name**.<br>3. Click **Place Order**. | Checkout is blocked, a clear empty-cart validation message appears, `Aarav Sharma` remains in the input, and no confirmation is displayed. | Validation alert displayed: `"Your cart is empty. Add at least one item before placing an order."` Input preserved `Aarav Sharma`, total stayed `₹0.00`, and confirmation remained hidden (`0` console/page errors). | **PASS** | [manual-empty-cart.png](evidence/manual-empty-cart.png) |
| **MT-02** | Rapid double-click on Place Order | 1. Open ModernMart.<br>2. Add `Tote Bag` (qty `2`, `₹1,598.00`) and `Coffee Mug` (qty `1`, `₹349.50`) for `₹1,947.50` total.<br>3. Enter `Aarav Sharma` in **Full Name**.<br>4. Rapidly double-click **Place Order** (`15ms` delay). | Exactly one order confirmation and one reference ID appear; the submit button is disabled so a second confirmation cannot be produced. | Exactly `1` confirmation rendered with reference `MM-I8BEPCBV` and total `₹1,947.50`. Button disabled with label `Order Placed` (`0` console/page errors). | **PASS** | [manual-double-click.png](evidence/manual-double-click.png) |

---

## 5. Defect Log

**No defects found** in the tested ModernMart build across the automated suite (`3/3` passed) and manual browser checks (`2/2` passed, `0` console/page errors).
