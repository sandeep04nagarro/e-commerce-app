# UI & UX Implementation Details

This document covers the styling, components, and user experience patterns implemented in the storefront.

## Styling with Tailwind CSS v4
The application uses the latest **Tailwind CSS v4** for a modern, utility-first styling approach.
- **Global Theme**: Defined in `app/globals.css` using OKLCH colors for high-fidelity color ranges.
- **Layout Centering**: Implemented via a global `.container` override to ensure content is always balanced on the screen.
- **Responsive Utilities**: Mobile-first design using Tailwind's breakpoint system (`sm:`, `md:`, `lg:`, `xl:`).

## Component Library (Shadcn UI)
We use **Shadcn UI**, a collection of re-usable components built on top of Radix UI primitives.
- **Customization**: Components like `Button`, `Input`, `Card`, and `Badge` are located in `components/ui/` and tailored to our design system.
- **Consistency**: Centralized theme variables ensure a cohesive look and feel across the entire app.

## UX Patterns

### 1. Perceived Performance (Skeletons)
To prevent "jumping" content during data loads, we use **Skeleton Loaders**.
- **`ProductSkeleton`**: Mimics the layout of a product card.
- **`loading.tsx`**: Next.js native loading states integrated into every main route.

### 2. Feedback Systems (Toasts)
Interactive actions provide immediate feedback:
- **Success Toasts**: "Item added to cart", "Order placed successfully".
- **Error Toasts**: "Login failed", "Failed to fetch products".

### 3. Hydration Handling
Since we use `localStorage` for state, we implement a **Mounting Pattern** to avoid React hydration errors:
```tsx
const [mounted, setMounted] = useState(false);
useEffect(() => setMounted(true), []);
// Only render browser-specific data after mount
{mounted && <span>{cartCount}</span>}
```

### 4. Navigation & Breadcrumbs
- **Dynamic Breadcrumbs**: Helper navigation links on PDP and category pages to help users orient themselves.
- **Mobile Menu**: A collapsible hamburger menu in the `Header` ensures accessibility on smaller devices.

### 5. Form Handling
The `CheckoutForm` and `LoginForm` include:
- **Validation**: Required fields and minimum lengths.
- **Loading States**: Buttons show "Processing..." during submissions to prevent double-clicks.
