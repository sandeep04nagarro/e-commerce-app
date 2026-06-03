# Landing Page Redesign Design

## Overview

Redesign the landing page from a minimal grayscale layout to a fresh, playful, image-rich experience with vibrant gradients, pastel category icons, and professional e-commerce sections.

## Design Sections (top to bottom)

### 1. Hero Section
- Full-width gradient background: green (`#10b981`) → teal (`#06b6d4`) → blue (`#3b82f6`)
- Decorative floating circles/shapes using CSS
- Headline: "Discover What You'll Love"
- Subheadline: "Shop the latest trends with unbeatable quality and prices"
- Inline search bar
- Two CTAs: "Shop Now" (primary) and "Browse Categories" (outline)
- Product images from the catalog displayed as floating cards with subtle rotation

### 2. Trust Badges Strip
- 4 badges: Free Shipping (`Truck`), Easy Returns (`RotateCcw`), Secure Payment (`ShieldCheck`), 24/7 Support (`Headphones`)
- Each badge has a pastel-colored icon circle

### 3. Categories Section
- Each category has a unique pastel-colored circular background
- Lucide icon centered in circle, name below
- Hover: scale + shadow
- All 24 categories displayed

### 4. Featured Products
- Enhanced product cards with colored "New" badge
- Hover reveals "Add to Cart" button overlay
- Border color change on hover

### 5. Why Shop With Us
- 4 feature cards: Curated Selection (`Sparkles`), Best Prices (`Tag`), Fast Delivery (`Zap`), Premium Quality (`Award`)
- Large colored icons, title, description

### 6. Promotional Banner
- Full-width orange→pink gradient
- "Summer Sale — Up to 40% Off" + "Shop Now" button

### 7. Newsletter Section
- Email input + subscribe button
- Subtle background pattern

## Files to Modify

- `app/page.tsx` — Complete rewrite of landing page
- `app/globals.css` — Add gradient and animation utilities

## No New Dependencies

All icons from existing lucide-react. All styling via Tailwind CSS.
