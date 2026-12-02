# HarvestHub — Frontend-only demo

HarvestHub is a local, frontend-only vegetable supply-chain demonstration built with React, TypeScript and Vite. It does **not** require a backend, PostgreSQL, MongoDB, API server, or database installation.

## Requirements
- Node.js 20 or newer
- npm
- VS Code (recommended)

## Run on Windows
1. Extract the ZIP file.
2. Open the extracted `HarvestHub` folder in VS Code.
3. Open Terminal → New Terminal.
4. Run:

```bash
npm run install:app
npm run dev
```

5. Open the local address Vite prints, normally `http://localhost:5173`.

You can also open `START-HARVESTHUB.bat` to install frontend dependencies and start the site.

## Demo login
Choose one of the five roles and click Continue:
- Boss / Admin
- Inventory Manager
- Payment Manager
- Delivery Partner
- Customer

Login is local demo navigation. It does not call `localhost:4000`, so the previous “Failed to fetch” login error is removed.

## Data and limitations
Inventory and order changes are saved in the browser's LocalStorage and shared between all roles **in the same browser profile**. This is suitable for a college demonstration on one device. It is not secure multi-user authentication, a real shared database, real payment processing, or a production multi-device system. Clearing browser site data resets saved demo changes.

## Folder structure
```text
HarvestHub/
  frontend/   React + Vite application
  package.json
  START-HARVESTHUB.bat
  README.md
```

## Updated customer shopping portal
The Customer role opens a separate shopping page with category filters, inventory-based vegetable availability, quantity controls, cart totals, delivery-address checkout, demo payment-method selection (UPI, card or cash on delivery), and a recent-orders section. Every role has a Logout button. Inventory Manager is a separate sign-in role with inventory, orders and overview access.

**Demo note:** checkout creates a local demo order only. It does not charge a payment method or book a real courier.
