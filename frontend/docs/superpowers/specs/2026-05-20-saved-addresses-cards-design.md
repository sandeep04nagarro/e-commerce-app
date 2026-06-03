# Saved Addresses & Cards in Checkout — Design Spec

## Overview

Add two features to the e-commerce app:
1. Use saved addresses (already in profile) during checkout
2. Add card/payment-method management in profile and use saved cards during checkout

All state remains client-side (Zustand + localStorage). No backend changes.

---

## 1. Saved Addresses in Checkout

### UX Flow
- Above the existing address form fields in `checkout-form.tsx`, show a saved-address selector
- If addresses exist in `useAddressStore`: show them as selectable cards/options
- Selecting one auto-fills the form fields (`fullName`, `address`, `city`, `postalCode`, `phone`)
- Fields remain editable after auto-fill — user can tweak before submit
- Include "Use different address" option to clear selection and enter manually
- If no saved addresses exist, show prompt: "Save an address in your profile for faster checkout" with link to `/profile`
- Default address (if set) is pre-selected on checkout page load

### Type Mapping
- Saved `Address` (8 fields) → checkout `ShippingAddress` (5 fields)
- Map: `fullName`, `address`, `city`, `postalCode`, `phone` directly
- Extra fields (`state`, `country`, `isDefault`, `id`) are ignored during mapping

### Implementation
- Modify `checkout-form.tsx` only
- Import `useAddressStore` and read addresses
- Add state: `selectedAddressId` to track which address is active
- On selection: map address fields into `formData`
- On "use different address": clear address-specific fields in `formData`

---

## 2. Card Management in Profile

### New Store: `useCardStore.ts`
- Zustand with `persist` middleware (key: `card-storage`)
- Types:
  ```typescript
  interface SavedCard {
    id: string;
    cardNumber: string;       // full number (demo app, stored in localStorage)
    lastFour: string;         // last 4 digits, derived
    cardholderName: string;
    expiry: string;           // MM/YY format
    brand: CardBrand;
    isDefault: boolean;
  }

  type CardBrand = 'visa' | 'mastercard' | 'amex' | 'discover' | 'unknown';
  ```
- Methods: `addCard`, `updateCard`, `deleteCard`, `getDefaultCard`
- Brand auto-detection: first digit(s) of card number
  - `4` → visa
  - `51-55` → mastercard
  - `34, 37` → amex
  - `6011, 65` → discover
  - else → unknown

### New "Payment Methods" Tab in Profile
- Added to `profile-content.tsx` as a 4th tab (alongside Profile, Addresses, Orders)
- Shows saved cards as virtual card visuals

### Virtual Card Visual
- Color-coded by brand:
  - Visa: blue gradient (#1a1f71 → #1a3a8a)
  - Mastercard: orange gradient (#eb001b → #f79e1b)
  - Amex: green gradient (#2e7d32 → #4caf50)
  - Discover: orange gradient (#ff6000 → #ff8c00)
  - Unknown: dark gray gradient
- Display elements:
  - Card chip icon (top left)
  - Masked number: `•••• •••• •••• {lastFour}`
  - Cardholder name
  - Expiry date with "VALID THRU" label
  - Default badge if `isDefault`
- Each card card has Edit (pencil) and Delete (trash) buttons

### Add Card Dialog
- Fields: Card Number, Cardholder Name, Expiry (MM/YY), CVV, Set as default
- CVV: shown during entry for realism, validated (3-4 digits), **not stored**
- Card number: masked input with spaces every 4 digits
- Brand updates live as user types first digits
- On save: store full number + derived fields; discard CVV

### Edit Card Dialog
- Fields: Cardholder Name (editable), Expiry (editable)
- Card Number: read-only, shown masked
- Set as default toggle
- CVV not shown during edit

### Delete Card
- Confirmation dialog like address delete
- Remove from store

---

## 3. Saved Cards in Checkout

### UX Flow
- Above the payment fields in `checkout-form.tsx`, show saved cards as selectable miniatures
- If cards exist in `useCardStore`: show them as small virtual card visuals
- Selecting a card auto-fills `cardNumber` and `expiry` fields
- CVV is **never** auto-filled — user must enter it manually each time (security)
- "Use different card" option to clear and enter manually
- Default card (if set) is pre-selected on page load
- If no saved cards, show nothing extra

### Implementation
- Modify `checkout-form.tsx` (same file as address changes)
- Import `useCardStore`
- Add state: `selectedCardId`
- On selection: copy `cardNumber` and `expiry` into `formData`
- Card number appears unmasked in the input field (user can see their card)

---

## Files to Create/Modify

### New Files
- `lib/store/useCardStore.ts` — Zustand store for saved cards
- `components/profile/payment-methods.tsx` — Card management component (virtual card list + crud)
- `components/profile/add-card-dialog.tsx` — Add card dialog
- `components/profile/edit-card-dialog.tsx` — Edit card dialog
- `components/profile/delete-card-dialog.tsx` — Delete card confirmation
- `components/checkout/saved-address-selector.tsx` — Address picker for checkout
- `components/checkout/saved-card-selector.tsx` — Card picker for checkout

### Modified Files
- `app/profile/profile-content.tsx` — Add Payment Methods tab
- `components/checkout/checkout-form.tsx` — Integrate address + card selectors

### No Changes
- Backend (`backend/`) — untouched
- `lib/types.ts` — Add `SavedCard` and `CardBrand` types
- Other profile/checkout infrastructure remains unchanged

---

## Data Flow

```
User saves address in profile
  → useAddressStore (localStorage)
  → Checkout reads from same store
  → User selects → auto-fills form → submits order

User saves card in profile
  → useCardStore (localStorage)
  → Checkout reads from same store
  → User selects → auto-fills cardNum + expiry → enters CVV → submits order
```

---

## Non-Goals
- No real payment processing or gateway integration
- No backend API changes
- No CVV storage (by design)
- No actual credit card validation (Luhn check optional but not required)
