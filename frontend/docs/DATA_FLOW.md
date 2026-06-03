# Data Flow & State Management

This document explains how data moves through the application, from the external API to the user's browser storage.

## API Layer (`lib/api.ts`)
The application interacts with [FakeStoreAPI](https://fakestoreapi.com/) for all product and category data.

### Data Fetching
- **Server-Side**: Pages like `Home` and `Products` use `async` components to fetch data during the request.
- **Client-Side**: The `Search` page and various interactive components fetch data on-demand.
- **Resilience**: A custom `fetchWithRetry` wrapper is used for all calls:
  ```typescript
  async function fetchWithRetry(url, options, retries = 3) {
    // Retries on 5xx or 429 status codes
    // 1-second delay between attempts
  }
  ```

## State Management (`lib/store/`)
We use **Zustand** for lightweight, predictable state management.

### Stores
1. **Cart Store (`useCartStore.ts`)**:
   - Manages items, quantities, and calculations (totals).
   - Syncs with `localStorage` via the `persist` middleware.
2. **Auth Store (`useAuthStore.ts`)**:
   - Handles mock login/logout.
   - Stores user profile information.
3. **Order Store (`useOrderStore.ts`)**:
   - Stores completed orders.
   - Generates unique order IDs (`ORD-...`).
4. **Toast Store (`useToastStore.ts`)**:
   - Manages transient notifications (success/error).
   - Automatically removes toasts after 3 seconds.

## Type System (`lib/types.ts`)
The application is fully typed to ensure data integrity.
- **`Product`**: ID, title, price, description, category, image, and rating object.
- **`CartItem`**: A wrapper around `Product` with a `quantity` field.
- **`Order`**: Comprehensive model including items, total, shipping address, status, and creation date.
- **`User`**: Mock user profile (id, email, name).

## Persistent Data Lifecycle
1. **Action**: User adds a product to the cart.
2. **Store Update**: `useCartStore` updates the `items` array.
3. **Persistence**: Zustand middleware automatically stringifies and saves the state to `localStorage`.
4. **Rehydration**: On page refresh, the store is initialized from `localStorage`.
5. **Component Update**: Any component listening to the store (e.g., `Header`'s cart badge) updates automatically.
