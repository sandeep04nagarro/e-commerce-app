'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ShoppingCart, Star } from 'lucide-react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Product } from '@/lib/types';
import { useCart } from '@/hooks/use-cart';
import { useToastStore } from '@/lib/store/useToastStore';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const { addItem } = useCart();
  const addToast = useToastStore((state) => state.addToast);

  const handleAddToCart = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product);
    addToast(`${product.title} added to cart`, 'success');
  };

  return (
    <Link href={`/product/${product.id}`}>
      <Card className="group flex flex-col overflow-hidden transition-all hover:shadow-lg h-full">
        <div className="aspect-square relative overflow-hidden bg-muted/50 p-4">
          <Image
            src={product.image}
            alt={product.title}
            priority={priority}
            fill
            className="object-contain transition-transform group-hover:scale-105"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
          />
        </div>
        <div className="flex flex-col p-4 space-y-3 flex-1">
          <Badge variant="secondary" className="text-xs">
            {product.category}
          </Badge>
          <h3 className="font-medium line-clamp-2 text-sm leading-snug">
            {product.title}
          </h3>
          <div className="flex items-center gap-1">
            <Star className="size-4 fill-yellow-500 text-yellow-500" />
            <span className="text-sm text-muted-foreground">
              {product.rating.rate} ({product.rating.count})
            </span>
          </div>
          <div className="mt-auto flex items-center justify-between">
            <span className="text-lg font-bold">${product.price.toFixed(2)}</span>
            <Button size="sm" onClick={handleAddToCart}>
              <ShoppingCart className="size-4" />
              Add
            </Button>
          </div>
        </div>
      </Card>
    </Link>
  );
}