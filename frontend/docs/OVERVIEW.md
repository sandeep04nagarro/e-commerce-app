# Project Overview & Demo Guide

Welcome to the Technical Demo of our E-Commerce Storefront. This document provides a high-level summary of the application and a suggested flow for your presentation.

## Core Features
- **Dynamic Product Catalog**: Fetching real-time data from FakeStoreAPI.
- **Advanced Filtering & Sorting**: Category-based navigation with price and rating sorts.
- **Client-Side Search**: Instant product searching across the entire catalog.
- **Shopping Cart Management**: Persistent cart state with quantity controls.
- **Mock Checkout Flow**: Shipping information collection and order generation.
- **Order Tracking**: Persistent order history for authenticated users.
- **Mock Authentication**: Email/Password based login with session persistence.

## Suggested Demo Flow

### 1. Landing & Discovery (Home Page)
- **Hero Section**: Highlight the modern UI using Tailwind CSS.
- **Categories**: Show how clicking a category fetches specific data.
- **Featured Products**: Demonstrate the `ProductGrid` component.

### 2. Product Browsing (PLP)
- **Navigation**: Use the "Products" link.
- **Filtering**: Select different categories in the sidebar.
- **Sorting**: Change the sort order (Price/Rating) and explain how the URL parameters change.
- **Skeleton Loaders**: Refresh the page to show the smooth loading experience.

### 3. Product Detail (PDP)
- **Interactivity**: Select a product, adjust quantity, and add to cart.
- **Related Products**: Explain the logic of showing similar items from the same category.
- **Toasts**: Point out the success notification when adding items.

### 4. Search Functionality
- **Real-time Querying**: Search for "electronics" or "jewelery".
- **Empty States**: Search for something non-existent to show the "No results" UI.

### 5. Cart & Persistence
- **State Management**: Show the cart page. Refresh the browser to prove the items stay in the cart (LocalStorage persistence).
- **Quantity Adjustments**: Update quantities and show the subtotal changing in real-time.

### 6. Checkout & Auth
- **Auth Guard**: Try to checkout while logged out. Show the redirect to the login page.
- **Mock Login**: Use `demo@example.com` to sign in.
- **Checkout Form**: Fill out the mock shipping/payment info.
- **Order Success**: Place the order and show the new success banner on the Order Details page.

### 7. Order History
- **Tracking**: View the "My Orders" page.
- **Timeline**: Show the order status timeline (Pending -> Processing, etc.).
