'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '@/hooks/use-cart';
import { CartItem } from './cart-item';
import { CartSummary } from './cart-summary';
import { Button } from '@/components/ui/button';

export function CartContent() {
  const [mounted, setMounted] = useState(false);
  const { items, getTotal } = useCart();

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="h-16 w-16 animate-pulse rounded-full bg-muted" />
        <div className="mt-4 h-6 w-32 animate-pulse rounded bg-muted" />
        <div className="mt-2 h-4 w-64 animate-pulse rounded bg-muted" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <ShoppingBag className="mb-4 size-16 text-muted-foreground" />
        <h2 className="mb-2 text-xl font-semibold">Your cart is empty</h2>
        <p className="mb-6 text-muted-foreground">
          Looks like you haven&apos;t added anything to your cart yet.
        </p>
        <Button asChild>
          <Link href="/products">Start Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <h1 className="mb-6 text-2xl font-bold">Shopping Cart ({items.length} items)</h1>
        <div className="divide-y">
          {items.map((item) => (
            <CartItem key={item.product.id} item={item} />
          ))}
        </div>
        <div className="mt-6 flex justify-between text-sm text-muted-foreground">
          <span>Total: ${getTotal().toFixed(2)}</span>
          <Link href="/products" className="hover:text-foreground">
            Continue Shopping
          </Link>
        </div>
      </div>

      <div className="lg:col-span-1">
        <CartSummary />
      </div>
    </div>
  );
}