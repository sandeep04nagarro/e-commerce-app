# Products Page Improvements Design

## Overview

Fix three issues on the `/products` page:
1. Add server-side pagination (12 products per page)
2. Fix category sidebar scrolling (independent scroll, not tied to main content)
3. Make product cards uniform height across each row

## 1. Pagination

### Backend Changes

**`backend/main.py`**
- Update `GET /products` endpoint to accept optional `page` (default 1) and `limit` (default 12) query params
- Calculate `skip = (page - 1) * limit`, pass to `product_service.get_all_products(skip, limit)`
- Return paginated response: `{ products: [...], total: N, page: X, limit: Y, totalPages: Z }`

**`backend/services/product_service.py`**
- Update `get_all_products()` to accept `skip` and `limit` params
- Pass them to DummyJSON API: `/products?limit={limit}&skip={skip}`
- Update `get_products_by_category()` similarly to support pagination

**`lib/api.ts`**
- Update `fetchProducts()` to accept optional `page` and `limit` params
- Add `fetchProductsByCategoryPaginated()` with same pagination support

### Frontend Changes

**`app/products/page.tsx`**
- Read `page` from searchParams (default 1)
- Pass `page` and `limit=12` to `fetchProducts()` / `fetchProductsByCategory()`
- Pass `totalPages` to a new `<Pagination>` component rendered below the product grid
- Sort happens on the fetched page's products (client-side sort of current page)

**`components/ui/pagination.tsx`** (new)
- Renders Previous/Next buttons and page number links
- Each page link navigates to `/products?page=N` (preserving category and sort params)
- Shows max 5 page numbers with ellipsis for large page counts
- Uses shadcn/ui Button and styling

## 2. Category Sidebar Scroll

**`app/products/page.tsx`**
- Change the sidebar `<aside>` inner container from `sticky top-24 space-y-6` to `sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto space-y-6`
- This makes the category list scroll independently within the viewport height
- Add `scrollbar-thin` or equivalent for clean scrollbar styling

## 3. Uniform Card Heights

**`components/product/product-card.tsx`**
- Add `h-full` to the `<Card>` element
- CSS grid (`items-stretch` is default) ensures all cards in a row stretch to match the tallest card
- The `h-full` makes the Card fill the stretched grid cell

## Files to Create

- `components/ui/pagination.tsx` — pagination UI component

## Files to Modify

- `backend/main.py` — add pagination params to `/products` and `/products/category/{category}`
- `backend/services/product_service.py` — support `skip`/`limit` in product fetching
- `lib/api.ts` — add pagination params to fetch functions
- `app/products/page.tsx` — read page param, pass to API, render pagination component, fix sidebar scroll
- `components/product/product-card.tsx` — add `h-full` for uniform heights
