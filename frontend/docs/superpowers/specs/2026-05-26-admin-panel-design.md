# Admin Panel Design

**Date:** 2026-05-26
**Project:** e-com-app (Next.js 16 + FastAPI + PostgreSQL)

## Overview

Full admin panel for the e-commerce application, covering order management, product management, user management, and dashboard analytics.

## Architecture

### Approach: Grouped routes with shared infrastructure

- Admin routes under `/admin/*` in Next.js with a dedicated `AdminLayout`
- Admin API endpoints prefixed with `/admin/*` in FastAPI
- Same database, same JWT auth, same deployment
- Role-based access control using a new `role` field on the User model

## Data Model Changes

### User Model — new field

```python
# backend/models.py — User model addition
role: str = "customer"  # "customer" | "admin"
```

### New Product Model

```python
# backend/models.py — new model
class ProductModel:
    __tablename__ = "products"
    id: str (primary key, auto-generated)
    title: str
    description: text
    price: float
    category: str
    image: str
    stock: int
    created_by: str (FK -> users.id)
    created_at: datetime
```

Orders continue using embedded JSON for items but reference local product IDs.

## Backend API Endpoints

### Auth / Middleware

- New `require_admin` dependency that checks `current_user.role == "admin"`
- Suspended users blocked at auth middleware level (`active: bool` on User model)

### Admin Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/admin/stats` | Dashboard aggregate stats |
| GET | `/admin/orders` | List all orders (paginated) |
| PATCH | `/admin/orders/{id}/status` | Update order status |
| GET | `/admin/products` | List local products |
| POST | `/admin/products` | Create product |
| PUT | `/admin/products/{id}` | Update product |
| DELETE | `/admin/products/{id}` | Delete product |
| GET | `/admin/users` | List all users |
| PATCH | `/admin/users/{id}/status` | Suspend/reactivate user |

## Frontend Structure

### Routes

```
/admin/layout.tsx          — Admin sidebar + header layout
  /admin/page.tsx          — Dashboard
  /admin/orders/           — Order management
  /admin/products/         — Product CRUD
  /admin/users/            — User management
```

### Route Guard

- `proxy.ts` middleware checks `role === "admin"` for `/admin/*`, redirects non-admins to `/`

### Components

All new components in `components/admin/`:
- `AdminSidebar` — left navigation
- `AdminHeader` — top bar with user info + "Back to Store"
- `StatsCard` — stat display card
- `DataTable` — reusable sortable/filterable/paginated table
- `OrderStatusUpdater` — status dropdown component
- `ProductForm` — create/edit product dialog
- `UserStatusToggle` — suspend/reactivate button

## Dashboard (`/admin/`)

- 4 stat cards: Revenue (total), Total Orders, Total Products, Total Users
- Revenue bar chart (last 7 days) — SVG-based, no chart library dependency
- Recent orders table (last 5 orders with status badges)
- All data from `/admin/stats` endpoint

## Order Management (`/admin/orders`)

- Table: Order ID, Customer, Items, Total, Status (badge), Date, Actions
- Status dropdown to update: Pending → Processing → Shipped → Delivered
- Expandable row for order details (shipping address, item list)
- Filter by status + search by order ID/customer
- Paginated

## Product Management (`/admin/products`)

- Table: Image thumbnail, Title, Category, Price, Stock, Actions
- "Add Product" button → dialog form (title, description, price, category, image URL, stock)
- Edit inline or via dialog
- Delete with confirmation dialog
- Products stored in new `products` table (migrated from DummyJSON on setup)

## User Management (`/admin/users`)

- Table: Name, Email, Orders Count, Joined Date, Status (Active/Suspended)
- Toggle button to suspend/reactivate
- Suspended users blocked at login via auth middleware
- View user's orders link

## Auth & Role Flow

1. Existing JWT login flow unchanged
2. On login, role is returned in user profile
3. Frontend stores role in auth store
4. Middleware checks role for admin routes
5. Backend `require_admin` dependency validates role on every admin endpoint
6. Admin account seeded during setup (existing user promoted to admin)

## Edge Cases

- Suspended admin user: cannot access admin panel, redirected with message
- Non-admin attempting to hit `/admin/*` endpoints: 403 Forbidden
- Empty dashboard: show "No data yet" placeholder states
- Product without image: show fallback placeholder
- Concurrent status updates: last-write-wins (acceptable for this scope)

## Out of Scope (v1)

- Real payment processing
- Email notifications
- Audit logs
- Bulk operations
- Role hierarchy (only admin/customer)

## Open Questions

- Admin account: `sandeep@mail.com` will be promoted to admin role on backend setup
