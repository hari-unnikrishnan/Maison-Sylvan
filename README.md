# Maison Sylvan — Botanical Haute Parfumerie (Frontend Showcase)

A luxury fragrance e-commerce frontend website with cinematic GSAP ScrollTrigger horizontal product storytelling, account authentication, role-based dashboards, admin product management, wishlist, shopping cart, checkout simulation, and order tracking.

## Technology Stack

- **HTML5**, **CSS3**, **Vanilla JavaScript**, **jQuery 3.7.1**
- **Bootstrap 5.3.3** & **Bootstrap Icons 1.11.3**
- **GSAP 3.12.5 & ScrollTrigger**
- **Google Fonts**: *Cormorant Garamond* (headings) & *Manrope* (body/UI)
- **Persistence**: Browser `localStorage` (Frontend-Only Demo)

> **Security & Demo Notice:** All authentication, role checks (`ADMIN` / `CUSTOMER`), product CRUD, checkout, and order tracking are simulated locally in `localStorage` for demonstration purposes only. Do not use client-side `localStorage` authentication for production user data or real payment processing.

## Demo Login Credentials

### Admin Account (Full Product Management + All Customer Order Status Control)
- **Email**: `admin@atelier.com`
- **Password**: `Admin@123`
- **Dashboard**: `pages/admin-dashboard.html`

### Customer Accounts
1. **Elena Conti**
   - **Email**: `customer@atelier.com`
   - **Password**: `Customer@123`
2. **Aarav Mehta**
   - **Email**: `aarav@atelierclient.com`
   - **Password**: `Floral@123`

## LocalStorage & IndexedDB Persistence

- `atelier_users` — Seeded admin & customer accounts plus newly registered users
- `atelier_current_user` — Active signed-in session
- `atelier_products` — Fragrance catalog synced live across Admin Dashboard, Homepage, Public Collections (`pages/collections.html`), Search, Catalog, and Product Details (`pages/product-details.html`). Only `status: "published"` items appear publicly; `draft` items remain visible only to Admin.
- `atelier_cart` — Persistent shopping bag items
- `atelier_orders` — Placed demo orders and delivery tracking statuses (`Order Placed`, `Processing`, `Shipped`, `Out for Delivery`, `Delivered`, `Cancelled`)
- `atelier_wishlist` — Per-user saved fragrance IDs
- `AtelierMediaDB` (IndexedDB) — Stores compressed uploaded product image blobs referenced via `idb://...` keys inside `atelier_products`, avoiding `localStorage` base64 bloat. (Note: data and uploaded images persist locally in the user's current browser only.)

## Project Structure

```text
luxury-fragrance/
├── index.html
├── pages/
│   ├── collections.html
│   ├── products.html
│   ├── about.html
│   ├── journal.html
│   ├── contact.html
│   ├── login.html
│   ├── register.html
│   ├── dashboard.html
│   └── admin-dashboard.html
├── assets/
│   ├── css/
│   │   ├── account.css
│   │   └── dashboard.css
│   ├── js/
│   │   ├── auth.js
│   │   ├── account.js
│   │   ├── dashboard.js
│   │   └── orders.js
│   ├── images/
│   ├── icons/
│   └── videos/
├── css/
│   ├── style.css
│   ├── responsive.css
│   └── animations.css
├── js/
│   ├── main.js
│   ├── animations.js
│   ├── products.js
│   └── cart.js
└── README.md
```
