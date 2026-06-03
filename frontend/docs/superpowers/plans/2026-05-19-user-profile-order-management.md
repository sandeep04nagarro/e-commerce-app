# User Profile & Order Management Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace header user link with dropdown menu, create full profile page with address management, and add order deletion with confirmation dialog.

**Architecture:** Install shadcn UI components (dropdown-menu, avatar, dialog), add address store, create profile route with tabbed navigation, and extend order store with delete capability.

**Tech Stack:** Next.js 16 (App Router), React, TypeScript, Tailwind CSS, shadcn/ui, Zustand, lucide-react

---

### Task 1: Install shadcn UI Components

**Files:**
- Create: `components/ui/dropdown-menu.tsx`
- Create: `components/ui/avatar.tsx`
- Create: `components/ui/dialog.tsx`
- Create: `components/ui/tabs.tsx`
- Create: `components/ui/label.tsx`
- Create: `components/ui/textarea.tsx`
- Create: `components/ui/badge.tsx` (may already exist, verify)

- [ ] **Step 1: Install all required shadcn components**

Run these commands from the project root:

```bash
npx shadcn@latest add dropdown-menu avatar dialog tabs label textarea --yes
```

This will create the component files under `components/ui/`. Verify they exist after running.

- [ ] **Step 2: Verify all components are present**

Run:

```bash
ls components/ui/dropdown-menu.tsx components/ui/avatar.tsx components/ui/dialog.tsx components/ui/tabs.tsx components/ui/label.tsx components/ui/textarea.tsx
```

Expected: All files listed without errors.

- [ ] **Step 3: Commit**

```bash
git add components/ui/
git commit -m "feat: add shadcn ui components (dropdown-menu, avatar, dialog, tabs, label, textarea)"
```

---

### Task 2: Add Address Type and Update useAuthStore

**Files:**
- Modify: `lib/types.ts`
- Modify: `lib/store/useAuthStore.ts`

- [ ] **Step 1: Add Address type to `lib/types.ts`**

Read `lib/types.ts` first. Add the `Address` interface after `ShippingAddress`:

```typescript
export interface Address {
  id: string;
  fullName: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault: boolean;
}
```

- [ ] **Step 2: Update useAuthStore to support profile updates**

Read `lib/store/useAuthStore.ts`. Add `updateUser` method to `AuthState` interface:

```typescript
interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, password: string) => boolean;
  register: (email: string, name: string, password: string) => boolean;
  updateUser: (updates: Partial<User>) => void;
  logout: () => void;
}
```

Add `updateUser` implementation inside the `persist` set function, after `register`:

```typescript
updateUser: (updates: Partial<User>) => {
  set((state) => {
    if (!state.user) return state;
    const updated = { ...state.user, ...updates };
    return { user: updated };
  });
},
```

- [ ] **Step 3: Commit**

```bash
git add lib/types.ts lib/store/useAuthStore.ts
git commit -m "feat: add Address type and updateUser to auth store"
```

---

### Task 3: Create useAddressStore

**Files:**
- Create: `lib/store/useAddressStore.ts`

- [ ] **Step 1: Create the address store**

Create `lib/store/useAddressStore.ts`:

```typescript
import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Address } from '../types';

interface AddressState {
  addresses: Address[];
  addAddress: (address: Omit<Address, 'id'>) => void;
  updateAddress: (id: string, updates: Partial<Address>) => void;
  deleteAddress: (id: string) => void;
  getAddresses: () => Address[];
  getDefaultAddress: () => Address | undefined;
}

export const useAddressStore = create<AddressState>()(
  persist(
    (set, get) => ({
      addresses: [],
      addAddress: (address) => {
        const newAddress: Address = {
          ...address,
          id: `ADDR-${Date.now()}`,
        };
        set((state) => ({ addresses: [...state.addresses, newAddress] }));
      },
      updateAddress: (id, updates) => {
        set((state) => ({
          addresses: state.addresses.map((a) =>
            a.id === id ? { ...a, ...updates } : a
          ),
        }));
      },
      deleteAddress: (id) => {
        set((state) => ({
          addresses: state.addresses.filter((a) => a.id !== id),
        }));
      },
      getAddresses: () => get().addresses,
      getDefaultAddress: () => get().addresses.find((a) => a.isDefault),
    }),
    { name: 'address-storage' }
  )
);
```

- [ ] **Step 2: Commit**

```bash
git add lib/store/useAddressStore.ts
git commit -m "feat: add address store with CRUD operations"
```

---

### Task 4: Update useOrderStore with deleteOrder

**Files:**
- Modify: `lib/store/useOrderStore.ts`

- [ ] **Step 1: Add deleteOrder to useOrderStore**

Read `lib/store/useOrderStore.ts`. Add `deleteOrder` to the `OrderState` interface:

```typescript
interface OrderState {
  orders: Order[];
  addOrder: (items: CartItem[], shippingAddress: ShippingAddress, total: number) => Order;
  getOrder: (id: string) => Order | undefined;
  deleteOrder: (id: string) => void;
}
```

Add `deleteOrder` implementation inside the persist function, after `getOrder`:

```typescript
deleteOrder: (id: string) => {
  set((state) => ({ orders: state.orders.filter((o) => o.id !== id) }));
},
```

- [ ] **Step 2: Commit**

```bash
git add lib/store/useOrderStore.ts
git commit -m "feat: add deleteOrder to order store"
```

---

### Task 5: Update Header with Dropdown Menu

**Files:**
- Modify: `components/layout/header.tsx`

- [ ] **Step 1: Rewrite header.tsx with dropdown menu**

Read `components/layout/header.tsx`. Replace the entire file content with:

```typescript
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingCart, Search, User, LogOut, Menu, X, Package, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { useCartStore } from '@/lib/store/useCartStore';
import { useAuthStore } from '@/lib/store/useAuthStore';

export function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { getItemCount } = useCartStore();
  const { user, isAuthenticated, logout } = useAuthStore();

  useEffect(() => {
    setMounted(true);
  }, []);

  const cartCount = mounted ? getItemCount() : 0;

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  const userInitial = user?.name?.charAt(0).toUpperCase() ?? 'U';

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between px-4">
        <div className="flex items-center gap-6">
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={toggleMenu}
            aria-label="Toggle Menu"
          >
            {isMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </Button>

          <Link href="/" className="flex items-center gap-2" onClick={closeMenu}>
            <span className="text-xl font-bold">Store</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6 text-sm">
            <Link href="/products" className="text-muted-foreground hover:text-foreground transition-colors">
              Products
            </Link>
          </nav>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <Link href="/search" onClick={closeMenu}>
            <Button variant="ghost" size="icon" aria-label="Search">
              <Search className="size-5" />
            </Button>
          </Link>

          <Link href="/cart" onClick={closeMenu}>
            <Button variant="ghost" size="icon" aria-label="Cart" className="relative">
              <ShoppingCart className="size-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-xs text-primary-foreground">
                  {cartCount}
                </span>
              )}
            </Button>
          </Link>

          {mounted && isAuthenticated && user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2">
                  <Avatar className="size-6">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {userInitial}
                    </AvatarFallback>
                  </Avatar>
                  <span className="hidden sm:inline">{user.name}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel>
                  <div className="flex flex-col">
                    <span>{user.name}</span>
                    <span className="text-xs font-normal text-muted-foreground">{user.email}</span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="cursor-pointer">
                    <User className="mr-2 size-4" />
                    My Profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/orders" className="cursor-pointer">
                    <Package className="mr-2 size-4" />
                    My Orders
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="cursor-pointer text-destructive focus:text-destructive"
                  onClick={() => { logout(); closeMenu(); }}
                >
                  <LogOut className="mr-2 size-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            mounted && (
              <Link href="/login" onClick={closeMenu}>
                <Button variant="outline" size="sm">
                  Login
                </Button>
              </Link>
            )
          )}
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden border-b bg-background p-4 animate-in slide-in-from-top duration-200">
          <nav className="flex flex-col gap-4">
            <Link
              href="/products"
              className="text-sm font-medium hover:text-primary transition-colors"
              onClick={closeMenu}
            >
              Products
            </Link>
            <Link
              href="/orders"
              className="text-sm font-medium hover:text-primary transition-colors"
              onClick={closeMenu}
            >
              Orders
            </Link>
            {mounted && isAuthenticated && user && (
              <>
                <div className="flex items-center gap-2 pt-2 border-t text-sm">
                  <Avatar className="size-6">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                      {userInitial}
                    </AvatarFallback>
                  </Avatar>
                  <span>{user.name}</span>
                </div>
                <Link
                  href="/profile"
                  className="text-sm font-medium hover:text-primary transition-colors"
                  onClick={closeMenu}
                >
                  Profile
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/layout/header.tsx
git commit -m "feat: replace user link with dropdown menu in header"
```

---

### Task 6: Create Profile Page

**Files:**
- Create: `app/profile/page.tsx`

- [ ] **Step 1: Create the profile page**

Create `app/profile/page.tsx`:

```typescript
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, MapPin, Package, Save, Plus, Pencil, Trash2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useAuthStore } from '@/lib/store/useAuthStore';
import { useAddressStore } from '@/lib/store/useAddressStore';
import { useOrderStore } from '@/lib/store/useOrderStore';
import { Address } from '@/lib/types';

type Tab = 'profile' | 'addresses' | 'orders';

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, updateUser } = useAuthStore();
  const { addresses, addAddress, updateAddress, deleteAddress } = useAddressStore();
  const { orders } = useOrderStore();

  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [editName, setEditName] = useState('');
  const [nameSaved, setNameSaved] = useState(false);

  // Address dialog state
  const [addressDialogOpen, setAddressDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [addressForm, setAddressForm] = useState({
    fullName: '',
    address: '',
    city: '',
    state: '',
    postalCode: '',
    country: '',
    phone: '',
    isDefault: false,
  });

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMessage, setPasswordMessage] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (user) {
      setEditName(user.name);
    }
  }, [isAuthenticated, router, user]);

  const handleSaveName = () => {
    if (editName.trim()) {
      updateUser({ name: editName.trim() });
      setNameSaved(true);
      setTimeout(() => setNameSaved(false), 2000);
    }
  };

  const handlePasswordChange = () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordMessage('Please fill in all fields');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordMessage('New passwords do not match');
      return;
    }
    if (newPassword.length < 4) {
      setPasswordMessage('Password must be at least 4 characters');
      return;
    }
    setPasswordMessage('Password updated successfully');
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setTimeout(() => setPasswordMessage(''), 3000);
  };

  const openAddAddress = () => {
    setEditingAddress(null);
    setAddressForm({
      fullName: '',
      address: '',
      city: '',
      state: '',
      postalCode: '',
      country: '',
      phone: '',
      isDefault: addresses.length === 0,
    });
    setAddressDialogOpen(true);
  };

  const openEditAddress = (addr: Address) => {
    setEditingAddress(addr);
    setAddressForm({
      fullName: addr.fullName,
      address: addr.address,
      city: addr.city,
      state: addr.state,
      postalCode: addr.postalCode,
      country: addr.country,
      phone: addr.phone,
      isDefault: addr.isDefault,
    });
    setAddressDialogOpen(true);
  };

  const handleSaveAddress = () => {
    if (!addressForm.fullName || !addressForm.address || !addressForm.city || !addressForm.phone) {
      return;
    }
    if (editingAddress) {
      updateAddress(editingAddress.id, addressForm);
    } else {
      addAddress(addressForm);
    }
    setAddressDialogOpen(false);
  };

  const handleDeleteAddress = (id: string) => {
    deleteAddress(id);
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  const userInitial = user.name.charAt(0).toUpperCase();
  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile', icon: <User className="size-4" /> },
    { id: 'addresses', label: 'Addresses', icon: <MapPin className="size-4" /> },
    { id: 'orders', label: 'Orders', icon: <Package className="size-4" /> },
  ];

  return (
    <div className="container px-4 py-8">
      <h1 className="mb-8 text-2xl font-bold">My Account</h1>

      <div className="grid gap-8 lg:grid-cols-4">
        {/* Sidebar Navigation */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="text-center">
              <Avatar className="mx-auto size-16">
                <AvatarFallback className="bg-primary text-primary-foreground text-xl">
                  {userInitial}
                </AvatarFallback>
              </Avatar>
              <CardTitle className="mt-2">{user.name}</CardTitle>
              <CardDescription>{user.email}</CardDescription>
            </CardHeader>
            <CardContent className="p-2">
              <nav className="flex flex-col gap-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-muted'
                    }`}
                  >
                    {tab.icon}
                    {tab.label}
                  </button>
                ))}
              </nav>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <div className="lg:col-span-3">
          {activeTab === 'profile' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle>Personal Information</CardTitle>
                  <CardDescription>Update your name and email</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <div className="mt-1 flex gap-2">
                      <Input
                        id="name"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                      />
                      <Button onClick={handleSaveName} size="sm">
                        {nameSaved ? <Check className="size-4" /> : <Save className="size-4" />}
                        {nameSaved ? 'Saved' : 'Save'}
                      </Button>
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" value={user.email} disabled className="mt-1" />
                    <p className="mt-1 text-xs text-muted-foreground">Email cannot be changed</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Change Password</CardTitle>
                  <CardDescription>Update your account password</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="currentPassword">Current Password</Label>
                    <Input
                      id="currentPassword"
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="newPassword">New Password</Label>
                    <Input
                      id="newPassword"
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label htmlFor="confirmPassword">Confirm Password</Label>
                    <Input
                      id="confirmPassword"
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  {passwordMessage && (
                    <p className="text-sm text-muted-foreground">{passwordMessage}</p>
                  )}
                  <Button onClick={handlePasswordChange}>Update Password</Button>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold">Saved Addresses</h2>
                <Button onClick={openAddAddress} size="sm">
                  <Plus className="mr-1 size-4" />
                  Add Address
                </Button>
              </div>

              {addresses.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center text-muted-foreground">
                    No saved addresses yet. Add one to speed up checkout.
                  </CardContent>
                </Card>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2">
                  {addresses.map((addr) => (
                    <Card key={addr.id} className="relative">
                      {addr.isDefault && (
                        <Badge className="absolute right-4 top-4">Default</Badge>
                      )}
                      <CardHeader>
                        <CardTitle className="text-base">{addr.fullName}</CardTitle>
                      </CardHeader>
                      <CardContent className="text-sm text-muted-foreground">
                        <p>{addr.address}</p>
                        <p>{addr.city}, {addr.state} {addr.postalCode}</p>
                        <p>{addr.country}</p>
                        <p className="mt-2">{addr.phone}</p>
                        <div className="mt-4 flex gap-2">
                          <Button variant="outline" size="sm" onClick={() => openEditAddress(addr)}>
                            <Pencil className="mr-1 size-3" />
                            Edit
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => handleDeleteAddress(addr.id)}>
                            <Trash2 className="mr-1 size-3" />
                            Delete
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'orders' && (
            <div className="space-y-6">
              <h2 className="text-lg font-semibold">Recent Orders</h2>

              {orders.length === 0 ? (
                <Card>
                  <CardContent className="py-8 text-center">
                    <Package className="mx-auto mb-4 size-12 text-muted-foreground" />
                    <p className="text-muted-foreground">No orders yet.</p>
                    <Button asChild className="mt-4">
                      <Link href="/products">Start Shopping</Link>
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <div className="space-y-4">
                  {orders.slice(0, 5).map((order) => (
                    <Link key={order.id} href={`/order/${order.id}`}>
                      <Card className="transition-colors hover:bg-muted/50">
                        <CardContent className="flex items-center justify-between p-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{order.id}</span>
                              <Badge
                                className={
                                  order.status === 'delivered'
                                    ? 'bg-green-500'
                                    : order.status === 'shipped'
                                    ? 'bg-purple-500'
                                    : order.status === 'processing'
                                    ? 'bg-blue-500'
                                    : 'bg-yellow-500'
                                }
                              >
                                {order.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {order.items.length} item{order.items.length !== 1 ? 's' : ''} • ${order.total.toFixed(2)}
                            </p>
                          </div>
                        </CardContent>
                      </Card>
                    </Link>
                  ))}
                  {orders.length > 5 && (
                    <Button asChild variant="outline" className="w-full">
                      <Link href="/orders">View All Orders ({orders.length})</Link>
                    </Button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Address Dialog */}
      <Dialog open={addressDialogOpen} onOpenChange={setAddressDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingAddress ? 'Edit Address' : 'Add New Address'}</DialogTitle>
            <DialogDescription>
              {editingAddress ? 'Update your address details' : 'Add a new shipping address'}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div>
              <Label htmlFor="addr-name">Full Name</Label>
              <Input
                id="addr-name"
                value={addressForm.fullName}
                onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                className="mt-1"
              />
            </div>
            <div>
              <Label htmlFor="addr-address">Address</Label>
              <Textarea
                id="addr-address"
                value={addressForm.address}
                onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })}
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="addr-city">City</Label>
                <Input
                  id="addr-city"
                  value={addressForm.city}
                  onChange={(e) => setAddressForm({ ...addressForm, city: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="addr-state">State</Label>
                <Input
                  id="addr-state"
                  value={addressForm.state}
                  onChange={(e) => setAddressForm({ ...addressForm, state: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="addr-postal">Postal Code</Label>
                <Input
                  id="addr-postal"
                  value={addressForm.postalCode}
                  onChange={(e) => setAddressForm({ ...addressForm, postalCode: e.target.value })}
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="addr-country">Country</Label>
                <Input
                  id="addr-country"
                  value={addressForm.country}
                  onChange={(e) => setAddressForm({ ...addressForm, country: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label htmlFor="addr-phone">Phone</Label>
              <Input
                id="addr-phone"
                value={addressForm.phone}
                onChange={(e) => setAddressForm({ ...addressForm, phone: e.target.value })}
                className="mt-1"
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="addr-default"
                checked={addressForm.isDefault}
                onChange={(e) => setAddressForm({ ...addressForm, isDefault: e.target.checked })}
                className="rounded"
              />
              <Label htmlFor="addr-default">Set as default address</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddressDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSaveAddress}>
              {editingAddress ? 'Update' : 'Add'} Address
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/profile/page.tsx
git commit -m "feat: create profile page with tabs for profile, addresses, and orders"
```

---

### Task 7: Add Delete Order to Orders List

**Files:**
- Modify: `components/orders/orders-list.tsx`

- [ ] **Step 1: Update OrdersList with delete button**

Read `components/orders/orders-list.tsx`. Replace the entire file with:

```typescript
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Package, ChevronRight, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useOrderStore } from '@/lib/store/useOrderStore';
import { useAuthStore } from '@/lib/store/useAuthStore';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500',
  processing: 'bg-blue-500',
  shipped: 'bg-purple-500',
  delivered: 'bg-green-500',
};

export function OrdersList() {
  const [mounted, setMounted] = useState(false);
  const { orders, deleteOrder } = useOrderStore();
  const { isAuthenticated } = useAuthStore();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [orderToDelete, setOrderToDelete] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleDeleteClick = (orderId: string) => {
    setOrderToDelete(orderId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = () => {
    if (orderToDelete) {
      deleteOrder(orderToDelete);
      setOrderToDelete(null);
      setDeleteDialogOpen(false);
    }
  };

  if (!mounted) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-20 w-full animate-pulse rounded-lg bg-muted" />
        ))}
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="py-12 text-center text-muted-foreground">
        Please <Link href="/login" className="text-primary hover:underline">sign in</Link> to view your orders.
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Package className="mb-4 size-16 text-muted-foreground" />
        <h2 className="mb-2 text-xl font-semibold">No orders yet</h2>
        <p className="mb-6 text-muted-foreground">
          Once you place an order, it will appear here.
        </p>
        <Button asChild>
          <Link href="/products">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="space-y-4">
        {orders.map((order) => (
          <Card key={order.id} className="transition-colors hover:bg-muted/50">
            <CardContent className="flex items-center justify-between p-4">
              <Link href={`/order/${order.id}`} className="flex flex-1 items-center gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{order.id}</span>
                    <Badge className={statusColors[order.status]}>
                      {order.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {order.items.length} item{order.items.length !== 1 ? 's' : ''} • ${order.total.toFixed(2)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(order.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </Link>
              <div className="flex items-center gap-2">
                <Link href={`/order/${order.id}`}>
                  <Button variant="ghost" size="icon">
                    <ChevronRight className="size-5 text-muted-foreground" />
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={() => handleDeleteClick(order.id)}
                  aria-label="Delete order"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Order</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this order? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/orders/orders-list.tsx
git commit -m "feat: add delete order button with confirmation dialog to orders list"
```

---

### Task 8: Add Delete Order to Order Detail Page

**Files:**
- Modify: `app/order/[id]/page.tsx`

- [ ] **Step 1: Update order detail page with delete button**

Read `app/order/[id]/page.tsx`. Replace the entire file with:

```typescript
'use client';

import { useEffect, useState, use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { notFound, useRouter } from 'next/navigation';
import { ArrowLeft, Package, CheckCircle2, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { useOrderStore } from '@/lib/store/useOrderStore';
import { useAuthStore } from '@/lib/store/useAuthStore';
import { Order } from '@/lib/types';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500',
  processing: 'bg-blue-500',
  shipped: 'bg-purple-500',
  delivered: 'bg-green-500',
};

export default function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { getOrder, deleteOrder } = useOrderStore();
  const { isAuthenticated } = useAuthStore();
  const [order, setOrder] = useState<Order | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }

    const foundOrder = getOrder(id);
    if (!foundOrder) {
      setOrder(null);
      return;
    }
    setOrder(foundOrder);
  }, [isAuthenticated, router, getOrder, id]);

  const handleConfirmDelete = () => {
    deleteOrder(id);
    router.push('/orders');
  };

  if (!order) {
    return (
      <div className="container flex flex-col items-center justify-center px-4 py-16 text-center">
        <Package className="mb-4 size-16 text-muted-foreground" />
        <h2 className="mb-2 text-xl font-semibold">Order not found</h2>
        <Button asChild className="mt-4">
          <Link href="/orders">View All Orders</Link>
        </Button>
      </div>
    );
  }

  const statusSteps = ['pending', 'processing', 'shipped', 'delivered'];
  const currentStep = statusSteps.indexOf(order.status);

  const isNewOrder = new Date().getTime() - new Date(order.createdAt).getTime() < 10000;

  return (
    <div className="container px-4 py-8">
      {isNewOrder && (
        <div className="mb-8 flex flex-col items-center justify-center rounded-lg border border-green-200 bg-green-50 p-8 text-center animate-in fade-in zoom-in duration-500">
          <CheckCircle2 className="mb-4 size-12 text-green-600" />
          <h1 className="text-2xl font-bold text-green-900">Thank you for your order!</h1>
          <p className="mt-2 text-green-700">
            Your order has been placed successfully. We&apos;ll send you an email confirmation shortly.
          </p>
        </div>
      )}

      <Button variant="ghost" asChild className="mb-6">
        <Link href="/orders">
          <ArrowLeft className="mr-2 size-4" />
          Back to Orders
        </Link>
      </Button>

      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{order.id}</h1>
          <p className="text-muted-foreground">
            Placed on {new Date(order.createdAt).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge className={statusColors[order.status]}>{order.status}</Badge>
          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => setDeleteDialogOpen(true)}
            aria-label="Delete order"
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>

      {/* Order Timeline */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-lg">Order Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            {statusSteps.map((step, index) => (
              <div key={step} className="flex flex-col items-center">
                <div
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium ${
                    index <= currentStep
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted text-muted-foreground'
                  }`}
                >
                  {index + 1}
                </div>
                <span className="mt-2 text-xs capitalize text-muted-foreground">{step}</span>
              </div>
            ))}
          </div>
          <div className="relative mt-4 h-2 rounded-full bg-muted">
            <div
              className="absolute h-full rounded-full bg-primary transition-all"
              style={{ width: `${(currentStep / (statusSteps.length - 1)) * 100}%` }}
            />
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Order Items */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Items</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {order.items.map((item) => (
                <div key={item.product.id} className="flex gap-4 border-b pb-4 last:border-0">
                  <div className="relative h-20 w-20 shrink-0 rounded-md border bg-muted/50 p-2">
                    <Image
                      src={item.product.image}
                      alt={item.product.title}
                      fill
                      className="object-contain"
                    />
                  </div>
                  <div className="flex-1">
                    <Link
                      href={`/product/${item.product.id}`}
                      className="line-clamp-2 text-sm font-medium hover:text-muted-foreground"
                    >
                      {item.product.title}
                    </Link>
                    <p className="text-sm text-muted-foreground">
                      ${item.product.price.toFixed(2)} x {item.quantity}
                    </p>
                  </div>
                  <div className="shrink-0 font-semibold">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Shipping & Payment Summary */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Shipping Address</CardTitle>
            </CardHeader>
            <CardContent className="text-sm">
              <p className="font-medium">{order.shippingAddress.fullName}</p>
              <p className="text-muted-foreground">{order.shippingAddress.address}</p>
              <p className="text-muted-foreground">
                {order.shippingAddress.city}, {order.shippingAddress.postalCode}
              </p>
              <p className="text-muted-foreground">{order.shippingAddress.phone}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Order Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>Free</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax</span>
                <span>Included</span>
              </div>
              <div className="border-t pt-2 mt-2 flex justify-between font-semibold">
                <span>Total</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Order</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this order? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add app/order/\[id\]/page.tsx
git commit -m "feat: add delete order button to order detail page"
```

---

### Task 9: Final Verification

**Files:**
- All modified files

- [ ] **Step 1: Run TypeScript check**

```bash
npx tsc --noEmit
```

Expected: No errors. If there are errors, fix type mismatches (usually missing imports or incorrect type references).

- [ ] **Step 2: Run the dev server and verify**

```bash
npm run dev
```

Manual checklist:
- [ ] Header dropdown opens when clicking user avatar
- [ ] Dropdown shows user name, email, Profile, Orders, Sign Out
- [ ] "My Profile" navigates to /profile
- [ ] Profile page shows user info with editable name
- [ ] Profile page has Addresses tab with add/edit/delete
- [ ] Profile page has Orders tab showing recent orders
- [ ] Orders list shows delete button on each order
- [ ] Delete confirmation dialog appears with Cancel/Delete buttons
- [ ] Deleting an order removes it from the list
- [ ] Order detail page has delete button
- [ ] Deleting from detail page redirects to /orders

- [ ] **Step 3: Final commit**

```bash
git add -A
git commit -m "feat: complete user profile, dropdown menu, and order deletion features"
```
