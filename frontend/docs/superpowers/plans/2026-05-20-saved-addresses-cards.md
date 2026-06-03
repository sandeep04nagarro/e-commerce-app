# Saved Addresses & Cards in Checkout — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Allow users to select saved addresses and saved cards during checkout instead of re-typing them.

**Architecture:** All state is client-side (Zustand + localStorage). Addresses already use `useAddressStore`; cards get a new `useCardStore`. Checkout form reads from both stores and auto-fills form fields on selection. Profile page gets a new "Payment Methods" tab with virtual card visuals.

**Tech Stack:** Next.js 16, React 19, Zustand 5, Tailwind CSS v4, Shadcn UI

---

### Task 1: Add `SavedCard` type and create `useCardStore`

**Files:**
- Modify: `lib/types.ts` (add types)
- Create: `lib/store/useCardStore.ts`

- [ ] **Step 1: Add `SavedCard` and `CardBrand` types to `lib/types.ts`**

Add after the `Address` interface:

```typescript
export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'discover' | 'unknown';

export interface SavedCard {
  id: string;
  cardNumber: string;
  lastFour: string;
  cardholderName: string;
  expiry: string;
  brand: CardBrand;
  isDefault: boolean;
}
```

- [ ] **Step 2: Create `lib/store/useCardStore.ts`**

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { SavedCard, CardBrand } from '../types';

function detectBrand(cardNumber: string): CardBrand {
  const first = cardNumber.charAt(0);
  const firstTwo = cardNumber.slice(0, 2);
  const firstFour = cardNumber.slice(0, 4);
  if (first === '4') return 'visa';
  if (['51', '52', '53', '54', '55'].includes(firstTwo)) return 'mastercard';
  if (['34', '37'].includes(firstTwo)) return 'amex';
  if (['6011', '65'].includes(firstFour)) return 'discover';
  return 'unknown';
}

function extractLastFour(cardNumber: string): string {
  return cardNumber.replace(/\s/g, '').slice(-4);
}

interface CardState {
  cards: SavedCard[];
  addCard: (data: { cardNumber: string; cardholderName: string; expiry: string; isDefault: boolean }) => void;
  updateCard: (id: string, updates: Partial<SavedCard>) => void;
  deleteCard: (id: string) => void;
  getDefaultCard: () => SavedCard | undefined;
}

export const useCardStore = create<CardState>()(
  persist(
    (set, get) => ({
      cards: [],
      addCard: (data) => {
        const brand = detectBrand(data.cardNumber);
        const lastFour = extractLastFour(data.cardNumber);
        const newCard: SavedCard = {
          id: `CARD-${Date.now()}`,
          cardNumber: data.cardNumber,
          lastFour,
          cardholderName: data.cardholderName,
          expiry: data.expiry,
          brand,
          isDefault: data.isDefault,
        };
        set((state) => {
          const updatedCards = data.isDefault
            ? state.cards.map((c) => ({ ...c, isDefault: false }))
            : state.cards;
          return { cards: [...updatedCards, newCard] };
        });
      },
      updateCard: (id, updates) => {
        set((state) => ({
          cards: state.cards.map((c) => {
            if (c.id !== id) return c;
            const merged = { ...c, ...updates };
            return merged;
          }),
        }));
        // If setting this card as default, unset others
        if (updates.isDefault) {
          set((state) => ({
            cards: state.cards.map((c) =>
              c.id !== id ? { ...c, isDefault: false } : c
            ),
          }));
        }
      },
      deleteCard: (id) => {
        set((state) => ({
          cards: state.cards.filter((c) => c.id !== id),
        }));
      },
      getDefaultCard: () => get().cards.find((c) => c.isDefault),
    }),
    { name: 'card-storage' }
  )
);
```

- [ ] **Step 3: Verify it compiles**

Run: `npx tsc --noEmit` (or `npm run typecheck` if available)
Expected: No type errors

---

### Task 2: Create virtual card component

**Files:**
- Create: `components/profile/virtual-card.tsx`

- [ ] **Step 1: Create `components/profile/virtual-card.tsx`**

```tsx
'use client';

import { SavedCard } from '@/lib/types';

const brandGradients: Record<string, string> = {
  visa: 'from-[#1a1f71] to-[#1a3a8a]',
  mastercard: 'from-[#eb001b] to-[#f79e1b]',
  amex: 'from-[#2e7d32] to-[#4caf50]',
  discover: 'from-[#ff6000] to-[#ff8c00]',
  unknown: 'from-[#374151] to-[#4b5563]',
};

function formatCardNumber(lastFour: string): string {
  const masked = '•••• •••• •••• ';
  return masked + lastFour;
}

interface VirtualCardProps {
  card: SavedCard;
  selected?: boolean;
  onSelect?: () => void;
  showActions?: boolean;
  onEdit?: () => void;
  onDelete?: () => void;
  compact?: boolean;
}

export function VirtualCard({ card, selected, onSelect, showActions, onEdit, onDelete, compact }: VirtualCardProps) {
  const gradient = brandGradients[card.brand] || brandGradients.unknown;

  const content = (
    <div
      className={`relative overflow-hidden rounded-xl p-4 text-white shadow-lg transition-transform bg-gradient-to-br ${gradient} ${
        selected ? 'ring-2 ring-white ring-offset-2 ring-offset-background scale-[1.02]' : ''
      } ${onSelect ? 'cursor-pointer hover:scale-[1.02]' : ''} ${compact ? 'p-3' : 'p-4'}`}
      onClick={onSelect}
    >
      {card.isDefault && (
        <span className="absolute right-2 top-2 rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide">
          Default
        </span>
      )}
      <div className="mb-3 flex items-center gap-1">
        <div className="size-6 rounded bg-yellow-300/60" />
        <div className="-ml-2 size-6 rounded bg-yellow-300/30" />
      </div>
      <p className={`mb-2 font-mono tracking-wider ${compact ? 'text-sm' : 'text-lg'}`}>
        {formatCardNumber(card.lastFour)}
      </p>
      <div className="flex items-end justify-between">
        <div>
          <p className={`font-medium ${compact ? 'text-xs' : 'text-sm'}`}>{card.cardholderName}</p>
        </div>
        <div className="text-right">
          <p className={`text-[10px] uppercase opacity-70 ${compact ? 'hidden' : ''}`}>VALID THRU</p>
          <p className={`font-mono ${compact ? 'text-xs' : 'text-sm'}`}>{card.expiry}</p>
        </div>
      </div>
      {showActions && (
        <div className="mt-3 flex gap-2 border-t border-white/20 pt-3">
          {onEdit && (
            <button
              onClick={(e) => { e.stopPropagation(); onEdit(); }}
              className="rounded-md bg-white/20 px-3 py-1 text-xs font-medium hover:bg-white/30 transition-colors"
            >
              Edit
            </button>
          )}
          {onDelete && (
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(); }}
              className="rounded-md bg-red-500/40 px-3 py-1 text-xs font-medium hover:bg-red-500/60 transition-colors"
            >
              Delete
            </button>
          )}
        </div>
      )}
    </div>
  );

  return content;
}
```

---

### Task 3: Create card management components (dialogs + payment-methods tab)

**Files:**
- Create: `components/profile/payment-methods.tsx`
- Create: `components/profile/add-card-dialog.tsx`
- Create: `components/profile/edit-card-dialog.tsx`
- Create: `components/profile/delete-card-dialog.tsx`

- [ ] **Step 1: Create `components/profile/add-card-dialog.tsx`**

```tsx
'use client';

import { useState } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface AddCardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: { cardNumber: string; cardholderName: string; expiry: string; cvv: string; isDefault: boolean }) => void;
}

export function AddCardDialog({ open, onOpenChange, onSave }: AddCardDialogProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [cardholderName, setCardholderName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [isDefault, setIsDefault] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardNumber.trim() || !cardholderName.trim() || !expiry.trim() || !cvv.trim()) return;
    onSave({ cardNumber, cardholderName, expiry, cvv, isDefault });
    setCardNumber('');
    setCardholderName('');
    setExpiry('');
    setCvv('');
    setIsDefault(false);
  };

  const formatCardNumber = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length > 2) {
      return digits.slice(0, 2) + '/' + digits.slice(2);
    }
    return digits;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Card</DialogTitle>
          <DialogDescription>Add a payment method for faster checkout.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div>
            <Label htmlFor="card-number">Card Number</Label>
            <Input
              id="card-number"
              placeholder="4242 4242 4242 4242"
              value={cardNumber}
              onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
              className="mt-1 font-mono"
              required
            />
          </div>
          <div>
            <Label htmlFor="card-name">Cardholder Name</Label>
            <Input
              id="card-name"
              placeholder="John Doe"
              value={cardholderName}
              onChange={(e) => setCardholderName(e.target.value)}
              className="mt-1"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="card-expiry">Expiry</Label>
              <Input
                id="card-expiry"
                placeholder="MM/YY"
                value={expiry}
                onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                className="mt-1 font-mono"
                required
              />
            </div>
            <div>
              <Label htmlFor="card-cvv">CVV</Label>
              <Input
                id="card-cvv"
                placeholder="123"
                type="password"
                maxLength={4}
                value={cvv}
                onChange={(e) => setCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                className="mt-1 font-mono"
                required
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="card-default"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="rounded"
            />
            <Label htmlFor="card-default">Set as default payment method</Label>
          </div>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit}>Add Card</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 2: Create `components/profile/edit-card-dialog.tsx`**

```tsx
'use client';

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { SavedCard } from '@/lib/types';

interface EditCardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  card: SavedCard;
  onSave: (id: string, updates: { cardholderName: string; expiry: string; isDefault: boolean }) => void;
}

export function EditCardDialog({ open, onOpenChange, card, onSave }: EditCardDialogProps) {
  const [cardholderName, setCardholderName] = useState(card.cardholderName);
  const [expiry, setExpiry] = useState(card.expiry);
  const [isDefault, setIsDefault] = useState(card.isDefault);

  useEffect(() => {
    setCardholderName(card.cardholderName);
    setExpiry(card.expiry);
    setIsDefault(card.isDefault);
  }, [card]);

  const formatExpiry = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length > 2) return digits.slice(0, 2) + '/' + digits.slice(2);
    return digits;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardholderName.trim() || !expiry.trim()) return;
    onSave(card.id, { cardholderName: cardholderName.trim(), expiry, isDefault });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Card</DialogTitle>
          <DialogDescription>Update card details.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <div>
            <Label>Card Number</Label>
            <Input
              value={`•••• •••• •••• ${card.lastFour}`}
              disabled
              className="mt-1 font-mono text-muted-foreground"
            />
          </div>
          <div>
            <Label htmlFor="edit-card-name">Cardholder Name</Label>
            <Input
              id="edit-card-name"
              value={cardholderName}
              onChange={(e) => setCardholderName(e.target.value)}
              className="mt-1"
              required
            />
          </div>
          <div>
            <Label htmlFor="edit-card-expiry">Expiry</Label>
            <Input
              id="edit-card-expiry"
              placeholder="MM/YY"
              value={expiry}
              onChange={(e) => setExpiry(formatExpiry(e.target.value))}
              className="mt-1 font-mono"
              required
            />
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="edit-card-default"
              checked={isDefault}
              onChange={(e) => setIsDefault(e.target.checked)}
              className="rounded"
            />
            <Label htmlFor="edit-card-default">Set as default payment method</Label>
          </div>
        </form>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button onClick={handleSubmit}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 3: Create `components/profile/delete-card-dialog.tsx`**

```tsx
'use client';

import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

interface DeleteCardDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export function DeleteCardDialog({ open, onOpenChange, onConfirm }: DeleteCardDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete Card</DialogTitle>
          <DialogDescription>
            Are you sure you want to delete this card? This action cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
          <Button variant="destructive" onClick={onConfirm}>Delete</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
```

- [ ] **Step 4: Create `components/profile/payment-methods.tsx`**

```tsx
'use client';

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useCardStore } from '@/lib/store/useCardStore';
import { useToastStore } from '@/lib/store/useToastStore';
import { SavedCard } from '@/lib/types';
import { VirtualCard } from './virtual-card';
import { AddCardDialog } from './add-card-dialog';
import { EditCardDialog } from './edit-card-dialog';
import { DeleteCardDialog } from './delete-card-dialog';

export function PaymentMethods() {
  const { cards, addCard, updateCard, deleteCard } = useCardStore();
  const addToast = useToastStore((state) => state.addToast);

  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<SavedCard | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [deleteCardTarget, setDeleteCardTarget] = useState<SavedCard | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const handleAddCard = (data: { cardNumber: string; cardholderName: string; expiry: string; cvv: string; isDefault: boolean }) => {
    addCard({
      cardNumber: data.cardNumber,
      cardholderName: data.cardholderName,
      expiry: data.expiry,
      isDefault: data.isDefault,
    });
    setAddDialogOpen(false);
    addToast('Card added successfully', 'success');
  };

  const handleEditCard = (id: string, updates: { cardholderName: string; expiry: string; isDefault: boolean }) => {
    updateCard(id, updates);
    setEditDialogOpen(false);
    setEditingCard(null);
    addToast('Card updated successfully', 'success');
  };

  const handleDeleteCard = () => {
    if (deleteCardTarget) {
      deleteCard(deleteCardTarget.id);
      setDeleteDialogOpen(false);
      setDeleteCardTarget(null);
      addToast('Card deleted', 'success');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Payment Methods</h2>
        <Button onClick={() => setAddDialogOpen(true)} size="sm">
          <Plus className="mr-1 size-4" />
          Add Card
        </Button>
      </div>

      {cards.length === 0 ? (
        <Card>
          <CardContent className="py-8 text-center text-muted-foreground">
            No saved cards yet. Add one to speed up checkout.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {cards.map((card) => (
            <VirtualCard
              key={card.id}
              card={card}
              showActions
              onEdit={() => {
                setEditingCard(card);
                setEditDialogOpen(true);
              }}
              onDelete={() => {
                setDeleteCardTarget(card);
                setDeleteDialogOpen(true);
              }}
            />
          ))}
        </div>
      )}

      <AddCardDialog open={addDialogOpen} onOpenChange={setAddDialogOpen} onSave={handleAddCard} />
      {editingCard && (
        <EditCardDialog open={editDialogOpen} onOpenChange={setEditDialogOpen} card={editingCard} onSave={handleEditCard} />
      )}
      <DeleteCardDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen} onConfirm={handleDeleteCard} />
    </div>
  );
}
```

---

### Task 4: Add "Payment Methods" tab to profile page

**Files:**
- Modify: `app/profile/profile-content.tsx`

- [ ] **Step 1: Import the `PaymentMethods` component and `CreditCard` icon**

Add `CreditCard` to the lucide-react import and `PaymentMethods` to the component imports:

```tsx
import { User, MapPin, Package, CreditCard, Save, Plus, Pencil, Trash2, Check } from 'lucide-react';
import { PaymentMethods } from '@/components/profile/payment-methods';
```

- [ ] **Step 2: Update the `Tab` type and tabs array**

Change:
```tsx
type Tab = 'profile' | 'addresses' | 'orders';
```
To:
```tsx
type Tab = 'profile' | 'addresses' | 'payment' | 'orders';
```

Add the new tab to the `tabs` array:
```tsx
const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
  { id: 'profile', label: 'Profile', icon: <User className="size-4" /> },
  { id: 'addresses', label: 'Addresses', icon: <MapPin className="size-4" /> },
  { id: 'payment', label: 'Payment', icon: <CreditCard className="size-4" /> },
  { id: 'orders', label: 'Orders', icon: <Package className="size-4" /> },
];
```

- [ ] **Step 3: Add the payment methods tab content**

Add between addresses and orders sections:

```tsx
{activeTab === 'payment' && <PaymentMethods />}
```

---

### Task 5: Create saved-address-selector for checkout

**Files:**
- Create: `components/checkout/saved-address-selector.tsx`

- [ ] **Step 1: Create `components/checkout/saved-address-selector.tsx`**

```tsx
'use client';

import { useAddressStore } from '@/lib/store/useAddressStore';
import { Address } from '@/lib/types';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

interface SavedAddressSelectorProps {
  selectedId: string | null;
  onSelect: (address: Address) => void;
  onDeselect: () => void;
}

export function SavedAddressSelector({ selectedId, onSelect, onDeselect }: SavedAddressSelectorProps) {
  const { addresses } = useAddressStore();

  if (addresses.length === 0) {
    return (
      <p className="mb-4 text-sm text-muted-foreground">
        No saved addresses.{' '}
        <a href="/profile" className="text-primary underline underline-offset-2">
          Add one in your profile
        </a>{' '}
        for faster checkout.
      </p>
    );
  }

  return (
    <div className="mb-4">
      <p className="mb-2 text-sm font-medium text-muted-foreground">Saved Addresses</p>
      <div className="flex flex-wrap gap-2">
        {addresses.map((addr) => (
          <button
            key={addr.id}
            type="button"
            onClick={() => selectedId === addr.id ? onDeselect() : onSelect(addr)}
            className={cn(
              'relative flex items-start gap-2 rounded-lg border p-3 text-left text-sm transition-all hover:bg-muted/50',
              selectedId === addr.id
                ? 'border-primary bg-primary/5 ring-1 ring-primary'
                : 'border-border'
            )}
          >
            {selectedId === addr.id && (
              <Check className="mt-0.5 size-4 shrink-0 text-primary" />
            )}
            <div>
              <p className="font-medium">{addr.fullName}</p>
              <p className="text-muted-foreground">{addr.address}, {addr.city}</p>
              <p className="text-muted-foreground">{addr.phone}</p>
              {addr.isDefault && (
                <span className="mt-1 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary">
                  Default
                </span>
              )}
            </div>
          </button>
        ))}
        {selectedId && (
          <button
            type="button"
            onClick={onDeselect}
            className="rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground hover:bg-muted/50"
          >
            Enter manually
          </button>
        )}
      </div>
    </div>
  );
}
```

---

### Task 6: Create saved-card-selector for checkout

**Files:**
- Create: `components/checkout/saved-card-selector.tsx`

- [ ] **Step 1: Create `components/checkout/saved-card-selector.tsx`**

```tsx
'use client';

import { useCardStore } from '@/lib/store/useCardStore';
import { SavedCard } from '@/lib/types';
import { VirtualCard } from '@/components/profile/virtual-card';
import { Check } from 'lucide-react';

interface SavedCardSelectorProps {
  selectedId: string | null;
  onSelect: (card: SavedCard) => void;
  onDeselect: () => void;
}

export function SavedCardSelector({ selectedId, onSelect, onDeselect }: SavedCardSelectorProps) {
  const { cards } = useCardStore();

  if (cards.length === 0) return null;

  return (
    <div className="mb-4">
      <p className="mb-2 text-sm font-medium text-muted-foreground">Saved Cards</p>
      <div className="flex flex-wrap gap-3">
        {cards.map((card) => (
          <div key={card.id} className="relative w-64">
            <VirtualCard
              card={card}
              compact
              selected={selectedId === card.id}
              onSelect={() => selectedId === card.id ? onDeselect() : onSelect(card)}
            />
            {selectedId === card.id && (
              <span className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">
                <Check className="size-3" />
              </span>
            )}
          </div>
        ))}
        {selectedId && (
          <button
            type="button"
            onClick={onDeselect}
            className="flex items-center rounded-lg border border-dashed border-border p-3 text-sm text-muted-foreground hover:bg-muted/50"
          >
            Enter manually
          </button>
        )}
      </div>
    </div>
  );
}
```

---

### Task 7: Integrate selectors into checkout form

**Files:**
- Modify: `components/checkout/checkout-form.tsx`

- [ ] **Step 1: Update imports**

```tsx
import { ShippingAddress, Address, SavedCard } from '@/lib/types';
import { useAddressStore } from '@/lib/store/useAddressStore';
import { useCardStore } from '@/lib/store/useCardStore';
import { SavedAddressSelector } from '@/components/checkout/saved-address-selector';
import { SavedCardSelector } from '@/components/checkout/saved-card-selector';
```

- [ ] **Step 2: Add state for selected address ID and card ID**

After `const [formData, ...]`:
```tsx
const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
const [selectedCardId, setSelectedCardId] = useState<string | null>(null);
```

- [ ] **Step 3: Auto-select default address and card on mount**

Add a `useEffect`:
```tsx
const { getDefaultAddress } = useAddressStore();
const { getDefaultCard } = useCardStore();

useEffect(() => {
  const defaultAddr = getDefaultAddress();
  if (defaultAddr) {
    handleAddressSelect(defaultAddr);
  }
  const defaultCard = getDefaultCard();
  if (defaultCard) {
    handleCardSelect(defaultCard);
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, []);
```

Note: Move the handler functions above the `useEffect`.

- [ ] **Step 4: Add address/card selection handlers**

Before the `handleSubmit`:

```tsx
const handleAddressSelect = (addr: Address) => {
  setSelectedAddressId(addr.id);
  setFormData((prev) => ({
    ...prev,
    fullName: addr.fullName,
    address: addr.address,
    city: addr.city,
    postalCode: addr.postalCode,
    phone: addr.phone,
  }));
};

const handleAddressDeselect = () => {
  setSelectedAddressId(null);
  setFormData((prev) => ({
    ...prev,
    fullName: '',
    address: '',
    city: '',
    postalCode: '',
    phone: '',
  }));
};

const handleCardSelect = (card: SavedCard) => {
  setSelectedCardId(card.id);
  setFormData((prev) => ({
    ...prev,
    cardNumber: card.cardNumber,
    expiry: card.expiry,
  }));
};

const handleCardDeselect = () => {
  setSelectedCardId(null);
  setFormData((prev) => ({
    ...prev,
    cardNumber: '',
    expiry: '',
  }));
};
```

- [ ] **Step 5: Add selectors to the JSX**

Inside the shipping address section, after the `<h2>` and before the grid:

```tsx
<SavedAddressSelector
  selectedId={selectedAddressId}
  onSelect={handleAddressSelect}
  onDeselect={handleAddressDeselect}
/>
```

Inside the payment details section, after the `<p>` disclaimer and before the grid:

```tsx
<SavedCardSelector
  selectedId={selectedCardId}
  onSelect={handleCardSelect}
  onDeselect={handleCardDeselect}
/>
```

---

### Verification

- [ ] **Run typecheck**

```bash
npx tsc --noEmit
```

- [ ] **Build the app**

```bash
npm run build
```

- [ ] **Manual testing checklist:**
  1. Add an address in profile → see it appear in checkout → select it → form auto-fills → edit a field → submit → order placed
  2. Add a card in profile → see virtual card with correct brand color → see it in checkout → select → cardNumber + expiry auto-fill → enter CVV → submit
  3. Set default address/card → navigates to checkout → pre-selected
  4. Delete address/card → removed from both profile and checkout
  5. Test with no saved addresses/cards → checkout shows prompt/nothing
  6. Existing functionality preserved: manual entry still works, order creation still works
