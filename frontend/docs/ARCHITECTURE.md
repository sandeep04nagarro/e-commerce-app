# Technical Architecture

This document dives into the architectural decisions and patterns used in the E-Commerce Storefront.

## Tech Stack
- **Framework**: [Next.js 15+](https://nextjs.org/) (App Router)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Components**: [Shadcn UI](https://ui.shadcn.com/) (Primitive-based approach)
- **Icons**: [Lucide React](https://lucide.dev/)
- **State Management**: [Zustand](https://zustand-demo.pmnd.rs/) with [Persist Middleware](https://zustand.docs.pmnd.rs/middlewares/persist)
- **External API**: [FakeStoreAPI](https://fakestoreapi.com/)

## Key Architectural Patterns

### 1. Hybrid Rendering (Server vs. Client)
The app leverages Next.js App Router's hybrid approach:
- **Server Components (RSC)**: Used for data-heavy pages like the Home page and Product Listing. These fetch data on the server, reducing the JavaScript bundle sent to the client.
- **Client Components**: Used for interactivity (e.g., `AddToCart`, `CheckoutForm`, `ProductSort`). These are marked with the `'use client'` directive.

### 2. Global State Management
Instead of complex Redux setups, we use **Zustand**.
- **Slices**: State is divided into logical stores (`useCartStore`, `useAuthStore`, `useOrderStore`, `useToastStore`).
- **Persistence**: Cart, Auth, and Orders are persisted to `localStorage`.
- **Hydration Safety**: We use a `mounted` state pattern in client components to prevent SSR mismatches when reading from `localStorage`.

### 3. API Resilience
- **Retry Logic**: Implemented `fetchWithRetry` to handle transient network errors (timeouts, ECONNRESET).
- **Graceful Failures**: Custom `error.tsx` error boundaries and `not-found.tsx` handlers ensure the app remains functional even if specific parts fail.

### 4. Component Hierarchy
- **Layout Components**: High-level structural components like `Header` and `Footer`.
- **Feature Components**: Logic-specific components (e.g., `cart/`, `checkout/`, `product/`).
- **UI Components**: Atomic, reusable components (Shadcn) located in `components/ui/`.

## Performance Optimization
- **Image Optimization**: Images are served with `unoptimized: true` to avoid server-side timeouts from external APIs while maintaining high-quality display.
- **Skeleton Loaders**: Custom skeletons provide immediate visual feedback during async data fetching.
- **Dynamic Routing**: Leveraging Next.js file-based routing with dynamic segments (`[id]`) for products and orders.
