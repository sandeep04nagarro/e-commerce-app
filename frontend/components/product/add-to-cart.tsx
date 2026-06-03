'use client';

import { useState } from 'react';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Product } from '@/lib/types';
import { useCart } from '@/hooks/use-cart';
import { useToastStore } from '@/lib/store/useToastStore';

interface AddToCartProps {
  product: Product;
}

export function AddToCart({ product }: AddToCartProps) {
  const [quantity, setQuantity] = useState(1);
  const { addItem } = useCart();
  const addToast = useToastStore((state) => state.addToast);
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    addItem(product, quantity);
    setAdded(true);
    addToast(`${product.title} added to cart`, 'success');
    setTimeout(() => setAdded(false), 2000);
  };

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center border rounded-md">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          disabled={quantity <= 1}
        >
          <Minus className="size-4" />
        </Button>
        <span className="w-12 text-center font-medium">{quantity}</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setQuantity((q) => q + 1)}
        >
          <Plus className="size-4" />
        </Button>
      </div>
      <Button size="lg" onClick={handleAdd} className="gap-2">
        <ShoppingCart className="size-5" />
        {added ? 'Added!' : `Add to Cart - $${(product.price * quantity).toFixed(2)}`}
      </Button>
    </div>
  );
}