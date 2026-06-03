# User Profile & Order Management Redesign

## Overview

Three features to implement:
1. User avatar dropdown menu in header (replaces direct link to orders)
2. Full profile page with editable info, address management, and order history
3. Delete order functionality with elegant confirmation modal

## Architecture

### Feature 1: Header Dropdown Menu

**File: `components/layout/header.tsx`**

- Install shadcn `dropdown-menu` and `avatar` components
- Replace the current `<Link href="/orders">` + logout button with a single `DropdownMenu`
- Trigger: avatar circle with user initial + user name
- Content:
  - Header section: user name + email (non-clickable)
  - Menu items: "My Profile" (→ `/profile`), "My Orders" (→ `/orders`)
  - Separator
  - "Sign Out" (calls `logout()` from `useAuthStore`)
- Mobile menu remains unchanged (no dropdown)

**Dependencies added:**
- `components/ui/dropdown-menu.tsx`
- `components/ui/avatar.tsx`

### Feature 2: Profile Page

**Route: `app/profile/page.tsx`**

- Client component, auth-gated (redirect to `/login` if not authenticated)
- Layout: vertical tabs on left (Profile, Addresses, Orders), content on right
- Uses `Card` components for each section

**Profile Tab:**
- Display user name and email from `useAuthStore`
- Editable form: name field with save button
- Password change section: current password, new password, confirm password, save button
- All changes persisted to `useAuthStore` (mock store — updates `MOCK_USERS` array)

**Addresses Tab:**
- New store: `lib/store/useAddressStore.ts`
- Zustand store with `persist` middleware (localStorage key: `address-storage`)
- State: `addresses: Address[]`, with `addAddress`, `updateAddress`, `deleteAddress`, `getAddresses`
- `Address` type: `{ id, fullName, address, city, state, postalCode, country, phone, isDefault }`
- UI: list of address cards with edit/delete buttons, "Add New Address" button
- Add/edit uses a form in a `shadcn dialog`

**Orders Tab:**
- Shows last 5 orders from `useOrderStore`
- Each order: id, status badge, total, date
- "View All Orders" button linking to `/orders`

**Dependencies added:**
- `lib/store/useAddressStore.ts`
- `lib/types.ts` — add `Address` type
- `components/ui/dialog.tsx` (also used by delete confirmation)

### Feature 3: Delete Order

**Store: `lib/store/useOrderStore.ts`**

- Add `deleteOrder(id: string)` method: filters order out of `orders` array, persists via zustand persist

**Component: `components/orders/orders-list.tsx`**

- Each order card layout changes from full-card `<Link>` to a flex container with:
  - Left side: clickable area linking to `/order/[id]`
  - Right side: delete icon button (trash icon)
- Delete button triggers a confirmation dialog

**Component: `app/order/[id]/page.tsx`**

- Add a "Delete Order" button in the header area (next to the badge)
- Same confirmation dialog

**Confirmation Dialog:**
- Uses shadcn `Dialog` component
- Title: "Delete Order"
- Description: "Are you sure you want to delete this order? This action cannot be undone."
- Buttons: "Cancel" (variant: outline), "Delete" (variant: destructive)
- Opens via local state `useState<boolean>`
- On confirm: calls `deleteOrder(id)`, redirects to `/orders` if on detail page

## Data Flow

```
Header Dropdown
  └── useAuthStore (user, logout)
  └── Navigation links (/profile, /orders)

Profile Page
  └── useAuthStore (user info, update)
  └── useAddressStore (addresses CRUD)
  └── useOrderStore (recent orders)

Delete Order
  └── useOrderStore (deleteOrder)
  └── Dialog component (confirmation)
  └── Router redirect (if on detail page)
```

## Error Handling

- Profile page: redirect to `/login` if not authenticated
- Delete dialog: no error state needed (mock store, always succeeds)
- Address form: basic validation (required fields)

## Testing Approach

- Manual testing via dev server
- Verify dropdown opens/closes correctly
- Verify profile form updates persist
- Verify address CRUD operations
- Verify delete order removes from list and localStorage
- Verify delete dialog cancels correctly
