'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Minus, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { CartItem as CartItemType } from '@/lib/types';
import { useCart } from '@/hooks/use-cart';

interface CartItemProps {
  item: CartItemType;
}

export function CartItem({ item }: CartItemProps) {
  const { updateQuantity, removeItem } = useCart();
  const { product, quantity } = item;

  return (
    <div className="flex gap-4 border-b py-4">
      <Link href={`/product/${product.id}`} className="shrink-0">
        <div className="relative h-24 w-24 rounded-md border bg-muted/50 p-2">
          <Image
            src={product.image}
            alt={product.title}
            fill
            className="object-contain"
          />
        </div>
      </Link>

      <div className="flex flex-1 flex-col justify-between">
        <div>
          <Link
            href={`/product/${product.id}`}
            className="line-clamp-2 text-sm font-medium hover:text-muted-foreground"
          >
            {product.title}
          </Link>
          <p className="mt-1 text-sm text-muted-foreground">
            ${product.price.toFixed(2)} each
          </p>
        </div>

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              onClick={() => updateQuantity(product.id, quantity - 1)}
            >
              <Minus className="size-3" />
            </Button>
            <span className="w-8 text-center text-sm">{quantity}</span>
            <Button
              variant="outline"
              size="icon"
              className="size-8"
              onClick={() => updateQuantity(product.id, quantity + 1)}
            >
              <Plus className="size-3" />
            </Button>
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="text-muted-foreground hover:text-destructive"
            onClick={() => removeItem(product.id)}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      </div>

      <div className="shrink-0 text-right">
        <p className="font-semibold">${(product.price * quantity).toFixed(2)}</p>
      </div>
    </div>
  );
}