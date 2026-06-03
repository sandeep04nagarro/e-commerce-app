'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { User, MapPin, Package, CreditCard, Save, Plus, Pencil, Trash2, Check } from 'lucide-react';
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
import { useAuth } from '@/hooks/use-auth';
import { useAddresses } from '@/hooks/use-addresses';
import { useOrders } from '@/hooks/use-orders';
import { useToastStore } from '@/lib/store/useToastStore';
import { Address } from '@/lib/types';
import { PaymentMethods } from '@/components/profile/payment-methods';

type Tab = 'profile' | 'addresses' | 'payment' | 'orders';

export default function ProfileContent() {
  const router = useRouter();
  const { user, isAuthenticated, loading, updateUser } = useAuth();
  const { addresses, addAddress, updateAddress, deleteAddress } = useAddresses();
  const { orders } = useOrders();
  const addToast = useToastStore((state) => state.addToast);

  const [activeTab, setActiveTab] = useState<Tab>('profile');
  const [editName, setEditName] = useState('');
  const [nameSaved, setNameSaved] = useState(false);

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

  const [deleteAddressDialogOpen, setDeleteAddressDialogOpen] = useState(false);
  const [addressToDelete, setAddressToDelete] = useState<string | null>(null);

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (user) {
      setEditName(user.name);
    }
  }, [isAuthenticated, loading, router, user]);

  const handleSaveName = async () => {
    if (editName.trim()) {
      await updateUser({ name: editName.trim() });
      setNameSaved(true);
      addToast('Name updated successfully', 'success');
      setTimeout(() => setNameSaved(false), 2000);
    }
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

  const handleSaveAddress = async () => {
    if (!addressForm.fullName || !addressForm.address || !addressForm.city || !addressForm.phone) {
      return;
    }
    if (editingAddress) {
      await updateAddress(editingAddress.id, addressForm);
    } else {
      await addAddress(addressForm);
    }
    setAddressDialogOpen(false);
  };

  const handleDeleteAddressClick = (id: string) => {
    setAddressToDelete(id);
    setDeleteAddressDialogOpen(true);
  };

  const handleConfirmDeleteAddress = async () => {
    if (addressToDelete) {
      await deleteAddress(addressToDelete);
      addToast('Address deleted', 'success');
      setAddressToDelete(null);
      setDeleteAddressDialogOpen(false);
    }
  };

  if (loading) {
    return (
      <div className="container flex items-center justify-center px-4 py-16">
        <div className="size-8 animate-spin rounded-full border-4 border-muted border-t-primary" />
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return null;
  }

  const userInitial = user.name.charAt(0).toUpperCase();
  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: 'profile', label: 'Profile', icon: <User className="size-4" /> },
    { id: 'addresses', label: 'Addresses', icon: <MapPin className="size-4" /> },
    { id: 'payment', label: 'Payment', icon: <CreditCard className="size-4" /> },
    { id: 'orders', label: 'Orders', icon: <Package className="size-4" /> },
  ];

  return (
    <div className="container px-4 py-8">
      <h1 className="mb-8 text-2xl font-bold">My Account</h1>

      <div className="grid gap-8 lg:grid-cols-4">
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
                          <Button variant="destructive" size="sm" onClick={() => handleDeleteAddressClick(addr.id)}>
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

          {activeTab === 'payment' && <PaymentMethods />}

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

      <Dialog open={addressDialogOpen} onOpenChange={setAddressDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingAddress ? 'Edit Address' : 'Add New Address'}</DialogTitle>
            <DialogDescription>
              {editingAddress ? 'Update your address details' : 'Add a new shipping address'}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => { e.preventDefault(); handleSaveAddress(); }} className="grid gap-4">
            <div>
              <Label htmlFor="addr-name">Full Name</Label>
              <Input
                id="addr-name"
                value={addressForm.fullName}
                onChange={(e) => setAddressForm({ ...addressForm, fullName: e.target.value })}
                className="mt-1"
                required
              />
            </div>
            <div>
              <Label htmlFor="addr-address">Address</Label>
              <Textarea
                id="addr-address"
                value={addressForm.address}
                onChange={(e) => setAddressForm({ ...addressForm, address: e.target.value })}
                className="mt-1"
                required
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
                  required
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
                required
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
          </form>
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

      <Dialog open={deleteAddressDialogOpen} onOpenChange={setDeleteAddressDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Address</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this address? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteAddressDialogOpen(false)}>
              Cancel
            </Button>
            <Button variant="destructive" onClick={handleConfirmDeleteAddress}>
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
