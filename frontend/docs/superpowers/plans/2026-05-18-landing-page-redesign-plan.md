# Landing Page Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Redesign the landing page with a vibrant gradient hero, image-rich sections, colorful category cards, trust badges, feature cards, promotional banner, and newsletter section.

**Architecture:** Single-page redesign in `app/page.tsx` with new reusable section components in `components/landing/`. All styling via Tailwind CSS with gradients and animations. No new dependencies — only lucide-react icons already installed.

**Tech Stack:** Next.js 16 App Router, React, Tailwind CSS, lucide-react

---

## File Structure

| File | Action | Responsibility |
|------|--------|----------------|
| `app/page.tsx` | Modify | Landing page assembly |
| `components/landing/hero-section.tsx` | Create | Hero with gradient, images, search, CTAs |
| `components/landing/trust-badges.tsx` | Create | Trust badges strip |
| `components/landing/category-cards.tsx` | Create | Colorful category cards with icons |
| `components/landing/featured-products.tsx` | Create | Featured products with enhanced cards |
| `components/landing/feature-cards.tsx` | Create | Why Shop With Us section |
| `components/landing/promo-banner.tsx` | Create | Promotional banner |
| `components/landing/newsletter.tsx` | Create | Newsletter signup |

---

### Task 1: Create Hero Section Component

**Files:**
- Create: `components/landing/hero-section.tsx`

- [ ] **Step 1: Create the hero section component**

Create `components/landing/hero-section.tsx`:

```tsx
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShoppingBag, ArrowRight, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Image from 'next/image';

export function HeroSection() {
  const router = useRouter();
  const [search, setSearch] = useState('');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (search.trim()) {
      router.push(`/search?q=${encodeURIComponent(search.trim())}`);
    }
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-600 py-20 md:py-32">
      {/* Decorative floating shapes */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-20 -top-20 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute -bottom-32 -right-20 h-96 w-96 rounded-full bg-white/10 blur-3xl" />
        <div className="absolute left-1/3 top-1/4 h-32 w-32 rounded-full bg-white/5 blur-2xl" />
      </div>

      <div className="container relative mx-auto px-4">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Left: Text Content */}
          <div className="text-center lg:text-left">
            <span className="mb-4 inline-block rounded-full bg-white/20 px-4 py-1.5 text-sm font-medium text-white backdrop-blur-sm">
              New Collection 2026
            </span>
            <h1 className="mb-6 text-4xl font-bold tracking-tight text-white md:text-5xl lg:text-6xl">
              Discover What
              <span className="block text-yellow-300">You&apos;ll Love</span>
            </h1>
            <p className="mx-auto mb-8 max-w-lg text-lg text-white/90 md:text-xl lg:mx-0">
              Shop the latest trends with unbeatable quality and prices. Free shipping on orders over $100.
            </p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="mx-auto mb-6 flex max-w-md gap-2 lg:mx-0">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="h-12 rounded-full border-0 bg-white pl-10 pr-4 shadow-lg"
                />
              </div>
              <Button type="submit" size="lg" className="rounded-full bg-yellow-400 text-gray-900 hover:bg-yellow-500">
                <ArrowRight className="size-4" />
              </Button>
            </form>

            {/* CTA Buttons */}
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <Button asChild size="lg" className="rounded-full bg-white text-teal-700 hover:bg-gray-100 shadow-lg">
                <a href="/products">
                  <ShoppingBag className="mr-2 size-4" /> Shop Now
                </a>
              </Button>
              <Button asChild variant="outline" size="lg" className="rounded-full border-2 border-white text-white hover:bg-white/10">
                <a href="/products">Browse Categories</a>
              </Button>
            </div>
          </div>

          {/* Right: Product Images */}
          <div className="relative hidden lg:block">
            <div className="relative h-[400px]">
              {/* Floating product cards */}
              <div className="absolute left-8 top-4 h-48 w-40 rounded-2xl bg-white/20 p-3 shadow-xl backdrop-blur-sm rotate-[-6deg] transition-transform hover:rotate-0">
                <div className="relative h-full w-full overflow-hidden rounded-xl bg-white/30">
                  <Image
                    src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=200&fit=crop"
                    alt="Fashion"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
              <div className="absolute right-8 top-12 h-52 w-44 rounded-2xl bg-white/20 p-3 shadow-xl backdrop-blur-sm rotate-[8deg] transition-transform hover:rotate-0">
                <div className="relative h-full w-full overflow-hidden rounded-xl bg-white/30">
                  <Image
                    src="https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=200&h=200&fit=crop"
                    alt="Tech"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
              <div className="absolute bottom-4 left-1/3 h-44 w-40 rounded-2xl bg-white/20 p-3 shadow-xl backdrop-blur-sm rotate-[-3deg] transition-transform hover:rotate-0">
                <div className="relative h-full w-full overflow-hidden rounded-xl bg-white/30">
                  <Image
                    src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=200&h=200&fit=crop"
                    alt="Accessories"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify build compiles**

Run: `npx next build`
Expected: Build completes successfully.

- [ ] **Step 3: Commit**

```bash
git add components/landing/hero-section.tsx
git commit -m "feat: add hero section with gradient background and product images"
```

---

### Task 2: Create Trust Badges Component

**Files:**
- Create: `components/landing/trust-badges.tsx`

- [ ] **Step 1: Create the trust badges component**

Create `components/landing/trust-badges.tsx`:

```tsx
import { Truck, RotateCcw, ShieldCheck, Headphones } from 'lucide-react';

const badges = [
  {
    icon: Truck,
    title: 'Free Shipping',
    description: 'On orders over $100',
    bg: 'bg-emerald-100',
    iconColor: 'text-emerald-600',
  },
  {
    icon: RotateCcw,
    title: 'Easy Returns',
    description: '30-day return policy',
    bg: 'bg-blue-100',
    iconColor: 'text-blue-600',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Payment',
    description: '100% secure checkout',
    bg: 'bg-purple-100',
    iconColor: 'text-purple-600',
  },
  {
    icon: Headphones,
    title: '24/7 Support',
    description: 'Dedicated support',
    bg: 'bg-orange-100',
    iconColor: 'text-orange-600',
  },
];

export function TrustBadges() {
  return (
    <section className="bg-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4">
          {badges.map((badge) => (
            <div key={badge.title} className="flex flex-col items-center text-center">
              <div className={`mb-3 flex h-14 w-14 items-center justify-center rounded-full ${badge.bg}`}>
                <badge.icon className={`size-6 ${badge.iconColor}`} />
              </div>
              <h3 className="font-semibold">{badge.title}</h3>
              <p className="text-sm text-muted-foreground">{badge.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/landing/trust-badges.tsx
git commit -m "feat: add trust badges section"
```

---

### Task 3: Create Category Cards Component

**Files:**
- Create: `components/landing/category-cards.tsx`

- [ ] **Step 1: Create the category cards component**

Create `components/landing/category-cards.tsx`:

```tsx
import Link from 'next/link';
import {
  Sparkles,
  FlaskConical,
  Armchair,
  ShoppingBasket,
  Palette,
  UtensilsCrossed,
  Laptop,
  Shirt,
  Footprints,
  Watch,
  Smartphone,
  Bike,
  Droplets,
  Dumbbell,
  Sun,
  Tablet,
  Car,
  Briefcase,
  Gem,
  Package,
} from 'lucide-react';

const categoryConfig: Record<string, { icon: React.ComponentType<{ className?: string }>; bg: string; iconColor: string }> = {
  beauty: { icon: Sparkles, bg: 'bg-pink-100', iconColor: 'text-pink-600' },
  fragrances: { icon: FlaskConical, bg: 'bg-purple-100', iconColor: 'text-purple-600' },
  furniture: { icon: Armchair, bg: 'bg-amber-100', iconColor: 'text-amber-600' },
  groceries: { icon: ShoppingBasket, bg: 'bg-green-100', iconColor: 'text-green-600' },
  'home decoration': { icon: Palette, bg: 'bg-rose-100', iconColor: 'text-rose-600' },
  'kitchen accessories': { icon: UtensilsCrossed, bg: 'bg-orange-100', iconColor: 'text-orange-600' },
  laptops: { icon: Laptop, bg: 'bg-blue-100', iconColor: 'text-blue-600' },
  'mens shirts': { icon: Shirt, bg: 'bg-sky-100', iconColor: 'text-sky-600' },
  'mens shoes': { icon: Footprints, bg: 'bg-indigo-100', iconColor: 'text-indigo-600' },
  'mens watches': { icon: Watch, bg: 'bg-slate-100', iconColor: 'text-slate-600' },
  'mobile accessories': { icon: Smartphone, bg: 'bg-cyan-100', iconColor: 'text-cyan-600' },
  motorcycle: { icon: Bike, bg: 'bg-red-100', iconColor: 'text-red-600' },
  'skin care': { icon: Droplets, bg: 'bg-teal-100', iconColor: 'text-teal-600' },
  smartphones: { icon: Smartphone, bg: 'bg-violet-100', iconColor: 'text-violet-600' },
  'sports accessories': { icon: Dumbbell, bg: 'bg-lime-100', iconColor: 'text-lime-600' },
  sunglasses: { icon: Sun, bg: 'bg-yellow-100', iconColor: 'text-yellow-600' },
  tablets: { icon: Tablet, bg: 'bg-fuchsia-100', iconColor: 'text-fuchsia-600' },
  tops: { icon: Shirt, bg: 'bg-emerald-100', iconColor: 'text-emerald-600' },
  vehicle: { icon: Car, bg: 'bg-gray-100', iconColor: 'text-gray-600' },
  'womens bags': { icon: Briefcase, bg: 'bg-pink-100', iconColor: 'text-pink-600' },
  'womens dresses': { icon: Shirt, bg: 'bg-rose-100', iconColor: 'text-rose-600' },
  'womens jewellery': { icon: Gem, bg: 'bg-purple-100', iconColor: 'text-purple-600' },
  'womens shoes': { icon: Footprints, bg: 'bg-indigo-100', iconColor: 'text-indigo-600' },
  'womens watches': { icon: Watch, bg: 'bg-slate-100', iconColor: 'text-slate-600' },
};

const defaultConfig = { icon: Package, bg: 'bg-gray-100', iconColor: 'text-gray-600' };

export function CategoryCards({ categories }: { categories: string[] }) {
  return (
    <section className="bg-gray-50 py-16">
      <div className="container mx-auto px-4">
        <div className="mb-10 text-center">
          <h2 className="mb-2 text-3xl font-bold">Shop by Category</h2>
          <p className="text-muted-foreground">Explore our wide range of product categories</p>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
          {categories.map((category) => {
            const config = categoryConfig[category.toLowerCase()] || defaultConfig;
            const Icon = config.icon;

            return (
              <Link
                key={category}
                href={`/products?category=${encodeURIComponent(category)}`}
                className="group flex flex-col items-center rounded-2xl bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
              >
                <div className={`mb-3 flex h-16 w-16 items-center justify-center rounded-full ${config.bg} transition-transform group-hover:scale-110`}>
                  <Icon className={`size-7 ${config.iconColor}`} />
                </div>
                <span className="text-center text-sm font-medium capitalize">{category.replace(/-/g, ' ')}</span>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/landing/category-cards.tsx
git commit -m "feat: add colorful category cards with unique icons"
```

---

### Task 4: Create Featured Products Component

**Files:**
- Create: `components/landing/featured-products.tsx`

- [ ] **Step 1: Create the featured products component**

Create `components/landing/featured-products.tsx`:

```tsx
import Link from 'next/link';
import Image from 'next/image';
import { ShoppingCart, Star, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import { Product } from '@/lib/types';
import { useCartStore } from '@/lib/store/useCartStore';
import { useToastStore } from '@/lib/store/useToastStore';

export function FeaturedProducts({ products }: { products: Product[] }) {
  const addItem = useCartStore((state) => state.addItem);
  const addToast = useToastStore((state) => state.addToast);

  const handleAddToCart = (e: React.MouseEvent, product: Product) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product);
    addToast(`${product.title} added to cart`, 'success');
  };

  return (
    <section className="bg-white py-16">
      <div className="container mx-auto px-4">
        <div className="mb-10 flex items-center justify-between">
          <div>
            <h2 className="mb-2 text-3xl font-bold">Featured Products</h2>
            <p className="text-muted-foreground">Handpicked items just for you</p>
          </div>
          <Button variant="ghost" asChild>
            <Link href="/products">
              View All <ArrowRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <Link key={product.id} href={`/product/${product.id}`} className="group">
              <Card className="group relative h-full overflow-hidden transition-all hover:shadow-lg">
                {/* Image */}
                <div className="relative aspect-square overflow-hidden bg-muted/50 p-4">
                  <Image
                    src={product.image}
                    alt={product.title}
                    fill
                    className="object-contain transition-transform group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                  />
                  <Badge className="absolute left-3 top-3 bg-gradient-to-r from-emerald-500 to-teal-500 text-white">
                    New
                  </Badge>
                  {/* Hover overlay with Add to Cart */}
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 transition-opacity group-hover:opacity-100">
                    <Button
                      size="sm"
                      className="rounded-full bg-white text-gray-900 hover:bg-gray-100"
                      onClick={(e) => handleAddToCart(e, product)}
                    >
                      <ShoppingCart className="mr-2 size-4" />
                      Add to Cart
                    </Button>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4">
                  <p className="mb-1 text-xs text-muted-foreground capitalize">{product.category}</p>
                  <h3 className="mb-2 line-clamp-2 text-sm font-medium">{product.title}</h3>
                  <div className="flex items-center gap-1">
                    <Star className="size-3.5 fill-yellow-500 text-yellow-500" />
                    <span className="text-xs text-muted-foreground">
                      {product.rating.rate} ({product.rating.count})
                    </span>
                  </div>
                  <div className="mt-2 text-lg font-bold text-emerald-600">${product.price.toFixed(2)}</div>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/landing/featured-products.tsx
git commit -m "feat: add featured products section with hover effects"
```

---

### Task 5: Create Feature Cards, Promo Banner, and Newsletter Components

**Files:**
- Create: `components/landing/feature-cards.tsx`
- Create: `components/landing/promo-banner.tsx`
- Create: `components/landing/newsletter.tsx`

- [ ] **Step 1: Create feature cards component**

Create `components/landing/feature-cards.tsx`:

```tsx
import { Sparkles, Tag, Zap, Award } from 'lucide-react';

const features = [
  {
    icon: Sparkles,
    title: 'Curated Selection',
    description: 'Hand-picked products chosen by our expert team for quality and style.',
    bg: 'bg-gradient-to-br from-emerald-500 to-teal-500',
  },
  {
    icon: Tag,
    title: 'Best Prices',
    description: 'Competitive pricing with regular deals and exclusive member discounts.',
    bg: 'bg-gradient-to-br from-blue-500 to-cyan-500',
  },
  {
    icon: Zap,
    title: 'Fast Delivery',
    description: 'Express shipping options with real-time tracking on every order.',
    bg: 'bg-gradient-to-br from-purple-500 to-pink-500',
  },
  {
    icon: Award,
    title: 'Premium Quality',
    description: 'Every product meets our strict quality standards before listing.',
    bg: 'bg-gradient-to-br from-orange-500 to-red-500',
  },
];

export function FeatureCards() {
  return (
    <section className="bg-gray-50 py-16">
      <div className="container mx-auto px-4">
        <div className="mb-10 text-center">
          <h2 className="mb-2 text-3xl font-bold">Why Shop With Us</h2>
          <p className="text-muted-foreground">What makes us different from the rest</p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <div
              key={feature.title}
              className="group rounded-2xl bg-white p-6 shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
            >
              <div className={`mb-4 inline-flex h-14 w-14 items-center justify-center rounded-xl ${feature.bg} text-white transition-transform group-hover:scale-110`}>
                <feature.icon className="size-6" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">{feature.title}</h3>
              <p className="text-sm text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Create promo banner component**

Create `components/landing/promo-banner.tsx`:

```tsx
import { ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function PromoBanner() {
  return (
    <section className="bg-gradient-to-r from-orange-500 via-pink-500 to-rose-500 py-16">
      <div className="container mx-auto px-4 text-center">
        <h2 className="mb-4 text-3xl font-bold text-white md:text-4xl">
          Summer Sale — Up to 40% Off
        </h2>
        <p className="mx-auto mb-8 max-w-lg text-white/90">
          Don&apos;t miss out on our biggest sale of the season. Limited time offer on thousands of items.
        </p>
        <Button asChild size="lg" className="rounded-full bg-white text-pink-600 hover:bg-gray-100 shadow-lg">
          <a href="/products">
            Shop Now <ArrowRight className="ml-2 size-4" />
          </a>
        </Button>
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Create newsletter component**

Create `components/landing/newsletter.tsx`:

```tsx
'use client';

import { useState } from 'react';
import { Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToastStore } from '@/lib/store/useToastStore';

export function Newsletter() {
  const [email, setEmail] = useState('');
  const addToast = useToastStore((state) => state.addToast);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      addToast('Thanks for subscribing!', 'success');
      setEmail('');
    }
  };

  return (
    <section className="bg-gray-50 py-16">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-xl text-center">
          <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-teal-100">
            <Mail className="size-6 text-teal-600" />
          </div>
          <h2 className="mb-2 text-3xl font-bold">Stay in the Loop</h2>
          <p className="mb-6 text-muted-foreground">
            Subscribe to our newsletter for exclusive deals and new arrivals.
          </p>
          <form onSubmit={handleSubmit} className="flex gap-2">
            <Input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-12 flex-1"
              required
            />
            <Button type="submit" size="lg" className="bg-teal-600 hover:bg-teal-700">
              Subscribe
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add components/landing/feature-cards.tsx components/landing/promo-banner.tsx components/landing/newsletter.tsx
git commit -m "feat: add feature cards, promo banner, and newsletter sections"
```

---

### Task 6: Assemble Landing Page

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Replace `app/page.tsx` with the full assembled page**

Replace the entire file content:

```tsx
import { fetchProducts, fetchCategories } from '@/lib/api';
import { HeroSection } from '@/components/landing/hero-section';
import { TrustBadges } from '@/components/landing/trust-badges';
import { CategoryCards } from '@/components/landing/category-cards';
import { FeaturedProducts } from '@/components/landing/featured-products';
import { FeatureCards } from '@/components/landing/feature-cards';
import { PromoBanner } from '@/components/landing/promo-banner';
import { Newsletter } from '@/components/landing/newsletter';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [productsResult, categories] = await Promise.all([
    fetchProducts(1, 8),
    fetchCategories(),
  ]);

  return (
    <div>
      <HeroSection />
      <TrustBadges />
      <CategoryCards categories={categories} />
      <FeaturedProducts products={productsResult.products} />
      <FeatureCards />
      <PromoBanner />
      <Newsletter />
    </div>
  );
}
```

- [ ] **Step 2: Verify build compiles**

Run: `npx next build`
Expected: Build completes successfully with no TypeScript errors.

- [ ] **Step 3: Commit**

```bash
git add app/page.tsx
git commit -m "feat: assemble redesigned landing page with all sections"
```

---

## Self-Review

1. **Spec coverage:**
   - Hero with gradient, product images, search, CTAs → Task 1 ✅
   - Trust badges strip → Task 2 ✅
   - Colorful category cards with unique icons → Task 3 ✅
   - Featured products with hover effects → Task 4 ✅
   - Why Shop With Us feature cards → Task 5 ✅
   - Promotional banner → Task 5 ✅
   - Newsletter section → Task 5 ✅
   - No new dependencies → All use lucide-react + Tailwind ✅

2. **Placeholder scan:** None found. All code is complete with exact content.

3. **Type consistency:** All components use `Product` from `@/lib/types`, `useCartStore`/`useToastStore` from existing stores, and shadcn/ui components with correct import paths.
