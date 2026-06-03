import Link from 'next/link';
import {
  ArrowRight,
  Package,
  Shirt,
  Gem,
  Smartphone,
  Sparkles,
  FlaskConical,
  Armchair,
  ShoppingBasket,
  Palette,
  UtensilsCrossed,
  Laptop,
  Footprints,
  Watch,
  Bike,
  Droplets,
  Dumbbell,
  Sun,
  Tablet,
  Car,
  Briefcase,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { fetchProducts, fetchCategories } from '@/lib/api';
import { ProductGrid } from '@/components/product/product-grid';

export const dynamic = 'force-dynamic';

const categoryIcons: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  beauty: Sparkles,
  fragrances: FlaskConical,
  furniture: Armchair,
  groceries: ShoppingBasket,
  'home decoration': Palette,
  'kitchen accessories': UtensilsCrossed,
  laptops: Laptop,
  'mens shirts': Shirt,
  'mens shoes': Footprints,
  'mens watches': Watch,
  'mobile accessories': Smartphone,
  motorcycle: Bike,
  'skin care': Droplets,
  smartphones: Smartphone,
  'sports accessories': Dumbbell,
  sunglasses: Sun,
  tablets: Tablet,
  tops: Shirt,
  vehicle: Car,
  'womens bags': Briefcase,
  'womens dresses': Shirt,
  'womens jewellery': Gem,
  'womens shoes': Footprints,
  'womens watches': Watch,
};

export default async function HomePage() {
  const [products, categories] = await Promise.all([
    fetchProducts(),
    fetchCategories(),
  ]);

  const featuredProducts = products.products.slice(0, 8);
  const displayCategories = categories.slice(0, 8);

  return (
    <div className="space-y-16 pb-16">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-muted/50 py-16 md:py-24">
        <div className="container px-4">
          <div className="mx-auto max-w-2xl text-center">
            <h1 className="mb-4 text-4xl font-bold tracking-tight md:text-5xl lg:text-6xl">
              Welcome to Our Store
            </h1>

            <p className="mb-8 text-lg text-muted-foreground md:text-xl">
              Discover amazing products at unbeatable prices.
            </p>

            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
              <Button asChild size="lg">
                <Link href="/products">
                  Shop Now <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>

              <Button asChild variant="outline" size="lg">
                <Link href="/products">
                  View Categories
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container px-4">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold">
            Shop by Category
          </h2>

          <Button variant="ghost" asChild>
            <Link href="/products">
              View All <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {displayCategories.map((category) => {
            const Icon = categoryIcons[category.toLowerCase()] || Package;

            return (
              <Link
                key={category}
                href={`/products?category=${encodeURIComponent(category)}`}
                className="group flex flex-col items-center rounded-lg border p-6 transition-colors hover:bg-muted/50"
              >
                <Icon className="mb-3 size-8 text-muted-foreground group-hover:text-foreground" />

                <span className="text-center text-sm font-medium capitalize">
                  {category.replace(/-/g, ' ')}
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Products */}
      <section className="container px-4">
        <div className="mb-8 flex items-center justify-between">
          <h2 className="text-2xl font-bold">
            Featured Products
          </h2>

          <Button variant="ghost" asChild>
            <Link href="/products">
              View All <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>

        <ProductGrid products={featuredProducts} />
      </section>
    </div>
  );
}