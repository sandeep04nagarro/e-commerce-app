'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useCart } from '@/hooks/use-cart';
import { useOrders } from '@/hooks/use-orders';
import { useAddresses } from '@/hooks/use-addresses';
import { useCards } from '@/hooks/use-cards';
import { useAuth } from '@/hooks/use-auth';
import { useToastStore } from '@/lib/store/useToastStore';
import { ShippingAddress, Address, SavedCard } from '@/lib/types';
import { SavedAddressSelector } from '@/components/checkout/saved-address-selector';
import { SavedCardSelector } from '@/components/checkout/saved-card-selector';

export function CheckoutForm() {
  const router = useRouter();
  const { items, getTotal, clearCart } = useCart();
  const { addOrder } = useOrders();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const addToast = useToastStore((state) => state.addToast);
  const { getDefaultAddress } = useAddresses();
  const { getDefaultCard } = useCards();
  const submittingRef = useRef(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<ShippingAddress & { cardNumber: string; expiry: string; cvv: string }>({
    fullName: '',
    address: '',
    city: '',
    postalCode: '',
    phone: '',
    cardNumber: '',
    expiry: '',
    cvv: '',
  });
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  useEffect(() => {
    if (authLoading) return;

    if (!submittingRef.current) {
      if (!isAuthenticated) {
        router.push('/login?redirect=/checkout');
      } else if (items.length === 0) {
        router.push('/cart');
      }
    }
  }, [isAuthenticated, authLoading, items.length, router]);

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

  if (!isAuthenticated || items.length === 0) {
    return null;
  }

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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { cardNumber, expiry, cvv, ...shippingAddress } = formData;
    
    const order = await addOrder(items, shippingAddress, total);
    
    if (order) {
      submittingRef.current = true;
      clearCart();
      addToast('Order placed successfully!', 'success');
      router.push(`/order/${order.id}`);
    } else {
      setLoading(false);
      addToast('Failed to place order. Please try again.', 'error');
    }
  };

  const subtotal = getTotal();
  const shipping = subtotal > 100 ? 0 : 9.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="grid gap-8 lg:grid-cols-3">
      {/* Form Sections */}
      <div className="space-y-6 lg:col-span-2">
        {/* Shipping Address */}
        <div className="rounded-lg border p-6">
          <h2 className="mb-4 text-lg font-semibold">Shipping Address</h2>
          <SavedAddressSelector
            selectedId={selectedAddressId}
            onSelect={handleAddressSelect}
            onDeselect={handleAddressDeselect}
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium">Full Name</label>
              <Input
                name="fullName"
                placeholder="John Doe"
                value={formData.fullName}
                onChange={handleChange}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium">Address</label>
              <Input
                name="address"
                placeholder="123 Main St"
                value={formData.address}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">City</label>
              <Input
                name="city"
                placeholder="New York"
                value={formData.city}
                onChange={handleChange}
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Postal Code</label>
              <Input
                name="postalCode"
                placeholder="10001"
                value={formData.postalCode}
                onChange={handleChange}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-sm font-medium">Phone</label>
              <Input
                name="phone"
                type="tel"
                placeholder="(555) 123-4567"
                value={formData.phone}
                onChange={handleChange}
                required
              />
            </div>
          </div>
        </div>

        {/* Payment Details */}
        <div className="rounded-lg border p-6">
          <h2 className="mb-4 text-lg font-semibold">Payment Details</h2>
          <p className="mb-4 text-sm text-muted-foreground">
            This is a demo. No real payment will be processed.
          </p>
          <SavedCardSelector
            selectedId={selectedCardId}
            onSelect={handleCardSelect}
            onDeselect={handleCardDeselect}
          />
          <div className="grid gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Card Number</label>
              <Input
                name="cardNumber"
                placeholder="4242 4242 4242 4242"
                value={formData.cardNumber}
                onChange={handleChange}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="mb-1 block text-sm font-medium">Expiry</label>
                <Input
                  name="expiry"
                  placeholder="MM/YY"
                  value={formData.expiry}
                  onChange={handleChange}
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">CVV</label>
                <Input
                  name="cvv"
                  placeholder="123"
                  value={formData.cvv}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Order Summary */}
      <div className="lg:col-span-1">
        <div className="sticky top-24 rounded-lg border bg-muted/50 p-6">
          <h3 className="mb-4 font-semibold">Order Summary</h3>
          <div className="space-y-2 text-sm">
            {items.map((item) => (
              <div key={item.product.id} className="flex justify-between">
                <span className="text-muted-foreground">
                  {item.product.title.slice(0, 25)}... x{item.quantity}
                </span>
                <span>${(item.product.price * item.quantity).toFixed(2)}</span>
              </div>
            ))}
            <div className="border-t pt-2 mt-2">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span>{shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax</span>
                <span>${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between border-t pt-2 mt-2 font-semibold">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>
          </div>
          <Button type="submit" className="mt-6 w-full" size="lg" disabled={loading}>
            {loading ? 'Processing...' : 'Place Order'}
          </Button>
        </div>
      </div>
    </form>
  );
}