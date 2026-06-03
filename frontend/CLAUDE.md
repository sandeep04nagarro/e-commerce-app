@AGENTS.md

E-Commerce Storefront Implementation Plan
Tech Stack
- 
Framework: Next.js 16 (App Router)
- 
UI: Tailwind CSS + ShadCN components
- 
State: Zustand + localStorage persistence
- 
API: FakeStoreAPI (https://fakestoreapi.com/products)
- 
Auth: localStorage-based mock auth
Suggested Folder Structure
app/
├── (auth)/
│   ├── login/page.tsx
├── (shop)/
│   ├── page.tsx              # Home
│   ├── products/page.tsx     # PLP
│   ├── product/[id]/page.tsx # PDP
│   ├── search/page.tsx
│   ├── cart/page.tsx
│   ├── checkout/page.tsx
│   ├── orders/page.tsx
│   └── order/[id]/page.tsx
├── layout.tsx                # Root layout
components/
├── layout/
│   ├── header.tsx
│   ├── footer.tsx
│   └── navbar.tsx
├── product/
│   ├── product-card.tsx
│   ├── product-grid.tsx
│   └── product-detail.tsx
├── cart/
│   ├── cart-item.tsx
│   └── cart-summary.tsx
├── checkout/
│   └── checkout-form.tsx
├── ui/                        # ShadCN components
lib/
├── api.ts                     # FakeStoreAPI fetcher
├── store.ts                   # Zustand stores
├── types.ts                   # TypeScript types
└── utils.ts
Iteration 1: Foundation & Core Setup
1.1 Type Definitions & API Layer
- 
Create lib/types.ts - Product, CartItem, Order, User interfaces
- 
Create lib/api.ts - API functions (fetchProducts, fetchProduct, fetchCategories)
- 
Add error handling utilities
1.2 Zustand Store Setup
- 
Create lib/store/useCartStore.ts - cart state + localStorage sync
- 
Create lib/store/useAuthStore.ts - auth state + localStorage sync
- 
Create lib/store/useOrderStore.ts - orders state + localStorage sync
1.3 Layout Components
- 
Create Header with logo, nav links, search icon, cart icon, user menu
- 
Create Footer with basic links
- 
Add to root layout
1.4 Core UI Components
- 
Button variants (shadcn already installed)
- 
Input, Card, Badge components as needed
Iteration 2: Home & Product Listing
2.1 Home Page
- 
Hero section with tagline + CTA button
- 
Category quick links (fetch from API)
- 
Featured products grid (6-8 items)
2.2 Product Listing Page (PLP)
- 
Category filter sidebar
- 
Product grid with cards
- 
Sort dropdown (price, rating)
- 
Pagination or infinite scroll
2.3 Product Card Component
- 
Image, title, price, rating
- 
Quick "Add to Cart" button
2.4 Product Detail Page (PDP)
- 
Full product info (images, description, price, rating)
- 
Quantity selector
- 
"Add to Cart" button
- 
Related products section
Iteration 3: Search, Cart & Checkout
3.1 Search
- 
Search page with query param
- 
Results grid
- 
Empty state handling
3.2 Cart Page
- 
Cart items list with quantity controls
- 
Remove item button
- 
Cart summary (subtotal, taxes, total)
- 
"Proceed to Checkout" button
3.3 Checkout
- 
Shipping form (name, address, phone)
- 
Payment form (mock - card number input, no real processing)
- 
Order review section
- 
Place Order button → creates order
Iteration 4: Orders & Auth
4.1 Orders Page
- 
List of past orders
- 
Order status badges
- 
Click to view details
4.2 Order Details Page
- 
Full order info (items, shipping, payment)
- 
Order timeline/status
4.3 Login/Logout
- 
Login page with email/password (mock)
- 
Store user in localStorage
- 
Header shows user name + logout when logged in
- 
Protect checkout/orders routes (optional)
Iteration 5: Polish & Clean-up
5.1 Loading States
- 
Skeleton loaders for products
- 
Button loading states
5.2 Error Handling
- 
Error boundaries
- 
Not found pages (404)
- 
API error toasts
5.3 Minor Improvements
- 
Responsive design fixes
- 
Empty states (empty cart, no orders)
- 
SEO metadata updates
Optional Future Enhancements (Not in Scope)
- 
Real payment integration (Stripe)
- 
User registration
- 
Admin dashboard
- 
Order cancellation
- 
Product reviews
- 
Wishlist
Summary
Iteration	Focus
1	Foundation (types, API, stores, layout)
2	Home + Product Listing + PDP
3	Search + Cart + Checkout
4	Orders + Auth
5	Polish (loading, errors, responsive)