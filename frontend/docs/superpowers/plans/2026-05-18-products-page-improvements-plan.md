# Products Page Improvements Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add server-side pagination (12 per page), fix category sidebar independent scrolling, and make product cards uniform height.

**Architecture:** Backend pagination via DummyJSON `skip`/`limit` params, frontend reads `page` from URL searchParams and renders pagination UI. Sidebar gets `max-h` + `overflow-y-auto` for independent scroll. Cards get `h-full` for uniform heights via CSS grid stretch.

**Tech Stack:** FastAPI (Python), Next.js 16 (App Router), shadcn/ui, DummyJSON API

---

## File Map

| File | Action | Responsibility |
|------|--------|----------------|
| `backend/services/product_service.py` | Modify | Support `skip`/`limit` params for product fetching |
| `backend/main.py` | Modify | Accept `page`/`limit` query params, return paginated response |
| `lib/api.ts` | Modify | Add pagination params to fetch functions |
| `components/product/product-card.tsx` | Modify | Add `h-full` for uniform card heights |
| `components/ui/pagination.tsx` | Create | Pagination UI component with page numbers and prev/next |
| `app/products/page.tsx` | Modify | Read page param, pass to API, render pagination, fix sidebar scroll |

---

### Task 1: Backend Pagination Support

**Files:**
- Modify: `backend/services/product_service.py`
- Modify: `backend/main.py`

- [ ] **Step 1: Update `product_service.py` to support pagination**

Replace the entire file content with:

```python
import httpx
from typing import List, Optional, Dict, Any
from ..core.config import settings
from ..schemas import Product, ProductRating

async def fetch_products_from_dummy(skip: int = 0, limit: int = 12) -> Dict[str, Any]:
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{settings.DUMMY_JSON_URL}/products?limit={limit}&skip={skip}")
        response.raise_for_status()
        return response.json()

def transform_dummy_product(p: dict) -> Product:
    return Product(
        id=p["id"],
        title=p["title"],
        price=p["price"],
        description=p["description"],
        category=p["category"],
        image=p.get("thumbnail") or p["images"][0],
        rating=ProductRating(
            rate=p.get("rating", 0.0),
            count=100
        )
    )

async def get_all_products(skip: int = 0, limit: int = 12) -> Dict[str, Any]:
    data = await fetch_products_from_dummy(skip, limit)
    products = [transform_dummy_product(p) for p in data["products"]]
    return {
        "products": products,
        "total": data.get("total", len(products)),
        "skip": skip,
        "limit": limit,
    }

async def get_product_by_id(product_id: int) -> Optional[Product]:
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{settings.DUMMY_JSON_URL}/products/{product_id}")
        if response.status_code == 404:
            return None
        response.raise_for_status()
        return transform_dummy_product(response.json())

async def get_categories() -> List[str]:
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{settings.DUMMY_JSON_URL}/products/categories")
        response.raise_for_status()
        data = response.json()
        if isinstance(data[0], dict):
            return [c["name"] for c in data]
        return data

async def get_products_by_category(category: str, skip: int = 0, limit: int = 12) -> Dict[str, Any]:
    async with httpx.AsyncClient() as client:
        response = await client.get(f"{settings.DUMMY_JSON_URL}/products/category/{category}?limit={limit}&skip={skip}")
        response.raise_for_status()
        data = response.json()
        products = [transform_dummy_product(p) for p in data["products"]]
        return {
            "products": products,
            "total": data.get("total", len(products)),
            "skip": skip,
            "limit": limit,
        }
```

- [ ] **Step 2: Update `main.py` to accept pagination params**

Replace the existing `/products` and `/products/category/{category}` routes with paginated versions. The full updated `main.py`:

```python
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from typing import List, Optional
from jose import JWTError, jwt
from datetime import datetime

from .core.config import settings
from .core.security import verify_password, get_password_hash, create_access_token
from .schemas import Product, User, UserCreate, Token, TokenData, Order, OrderCreate
from .services import product_service, db_service

app = FastAPI(title=settings.PROJECT_NAME)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="token")

async def get_current_user(token: str = Depends(oauth2_scheme)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
        token_data = TokenData(email=email)
    except JWTError:
        raise credentials_exception
    user = db_service.get_user_by_email(token_data.email)
    if user is None:
        raise credentials_exception
    return user

@app.post("/token", response_model=Token)
async def login_for_access_token(form_data: OAuth2PasswordRequestForm = Depends()):
    user = db_service.get_user_by_email(form_data.username)
    if not user or not verify_password(form_data.password, user["hashed_password"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token = create_access_token(subject=user["email"])
    return {"access_token": access_token, "token_type": "bearer"}

@app.post("/register", response_model=User)
async def register_user(user_in: UserCreate):
    user = db_service.get_user_by_email(user_in.email)
    if user:
        raise HTTPException(
            status_code=400,
            detail="User already exists"
        )
    hashed_pw = get_password_hash(user_in.password)
    new_user = db_service.create_user(user_in, hashed_pw)
    return new_user

@app.get("/users/me", response_model=User)
async def read_users_me(current_user: dict = Depends(get_current_user)):
    return current_user

@app.get("/products")
async def read_products(page: int = 1, limit: int = 12):
    skip = (page - 1) * limit
    result = await product_service.get_all_products(skip, limit)
    return result

@app.get("/products/categories", response_model=List[str])
async def read_categories():
    return await product_service.get_categories()

@app.get("/products/category/{category}")
async def read_products_by_category(category: str, page: int = 1, limit: int = 12):
    skip = (page - 1) * limit
    result = await product_service.get_products_by_category(category, skip, limit)
    return result

@app.get("/products/{product_id}", response_model=Product)
async def read_product(product_id: int):
    product = await product_service.get_product_by_id(product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product

@app.get("/search", response_model=List[Product])
async def search_products(q: str):
    all_result = await product_service.get_all_products(0, 100)
    all_products = all_result["products"]
    query = q.lower()
    return [
        p for p in all_products 
        if query in p.title.lower() or query in p.description.lower()
    ]

@app.post("/orders", response_model=Order)
async def create_order(order_in: OrderCreate, current_user: dict = Depends(get_current_user)):
    order_data = order_in.model_dump()
    order_data["user_id"] = current_user["id"]
    order_data["status"] = "pending"
    order_data["createdAt"] = datetime.now()
    return db_service.create_order(order_data)

@app.get("/orders", response_model=List[Order])
async def read_user_orders(current_user: dict = Depends(get_current_user)):
    return db_service.get_user_orders(current_user["id"])
```

- [ ] **Step 3: Verify backend starts**

Run:
```bash
cd backend && python -m uvicorn backend.main:app --reload
```
Expected: Server starts on port 8000 without errors.

- [ ] **Step 4: Commit**

```bash
git add backend/services/product_service.py backend/main.py
git commit -m "feat: add server-side pagination to products endpoints"
```

---

### Task 2: Frontend API and Product Card Updates

**Files:**
- Modify: `lib/api.ts`
- Modify: `components/product/product-card.tsx`

- [ ] **Step 1: Update `lib/api.ts` with pagination support**

Replace the entire file content with:

```typescript
import { Product } from './types';

const BASE_URL = 'http://localhost:8000';

interface PaginatedProducts {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}

async function fetchWithRetry(url: string, options: RequestInit = {}, retries = 3): Promise<Response> {
  let headers = { ...options.headers } as Record<string, string>;

  if (typeof window !== 'undefined') {
    try {
      const authStorage = localStorage.getItem('auth-storage');
      if (authStorage) {
        const { state } = JSON.parse(authStorage);
        if (state.token) {
          headers['Authorization'] = `Bearer ${state.token}`;
        }
      }
    } catch (e) {
      console.error('Failed to parse auth token', e);
    }
  }

  try {
    const res = await fetch(url, {
      ...options,
      headers,
    });

    if (!res.ok) {
      if (retries > 0 && (res.status >= 500 || res.status === 429)) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        return fetchWithRetry(url, options, retries - 1);
      }
      throw new Error(`Failed to fetch: ${res.statusText}`);
    }
    return res;
  } catch (error) {
    if (retries > 0) {
      await new Promise(resolve => setTimeout(resolve, 1000));
      return fetchWithRetry(url, options, retries - 1);
    }
    throw error;
  }
}

export async function fetchProducts(page = 1, limit = 12): Promise<PaginatedProducts> {
  const res = await fetchWithRetry(`${BASE_URL}/products?page=${page}&limit=${limit}`);
  return res.json();
}

export async function fetchProduct(id: string): Promise<Product> {
  const res = await fetchWithRetry(`${BASE_URL}/products/${id}`);
  return res.json();
}

export async function fetchCategories(): Promise<string[]> {
  const res = await fetchWithRetry(`${BASE_URL}/products/categories`);
  return res.json();
}

export async function fetchProductsByCategory(category: string, page = 1, limit = 12): Promise<PaginatedProducts> {
  const res = await fetchWithRetry(`${BASE_URL}/products/category/${encodeURIComponent(category)}?page=${page}&limit=${limit}`);
  return res.json();
}

export async function searchProducts(query: string): Promise<Product[]> {
  const res = await fetchWithRetry(`${BASE_URL}/search?q=${encodeURIComponent(query)}`);
  return res.json();
}
```

- [ ] **Step 2: Update `lib/types.ts` to add PaginatedProducts type**

Add this interface to the existing types file:

```typescript
export interface PaginatedProducts {
  products: Product[];
  total: number;
  skip: number;
  limit: number;
}
```

- [ ] **Step 3: Fix product card heights**

In `components/product/product-card.tsx`, change line 29 from:
```tsx
<Card className="group overflow-hidden transition-all hover:shadow-lg">
```
to:
```tsx
<Card className="group flex flex-col overflow-hidden transition-all hover:shadow-lg h-full">
```

Also change the `<div className="p-4 space-y-3">` on line 39 to:
```tsx
<div className="flex flex-col p-4 space-y-3 flex-1">
```

And change the last inner div `<div className="flex items-center justify-between">` on line 52 to:
```tsx
<div className="mt-auto flex items-center justify-between">
```

- [ ] **Step 4: Commit**

```bash
git add lib/api.ts lib/types.ts components/product/product-card.tsx
git commit -m "feat: add pagination API support and fix card heights"
```

---

### Task 3: Pagination UI Component

**Files:**
- Create: `components/ui/pagination.tsx`

- [ ] **Step 1: Create the pagination component**

Create `components/ui/pagination.tsx`:

```tsx
import Link from 'next/link';
import { Button } from './button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
}

export function Pagination({ currentPage, totalPages, baseUrl }: PaginationProps) {
  if (totalPages <= 1) return null;

  const getPageUrl = (page: number) => {
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}page=${page}`;
  };

  const pages: (number | string)[] = [];
  const maxVisible = 5;

  if (totalPages <= maxVisible) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    pages.push(1);
    if (currentPage > 3) pages.push('...');

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
  }

  return (
    <div className="mt-8 flex items-center justify-center gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={currentPage === 1}
        asChild={currentPage !== 1}
      >
        {currentPage === 1 ? (
          <span className="flex items-center gap-1">
            <ChevronLeft className="size-4" /> Previous
          </span>
        ) : (
          <Link href={getPageUrl(currentPage - 1)} className="flex items-center gap-1">
            <ChevronLeft className="size-4" /> Previous
          </Link>
        )}
      </Button>

      {pages.map((page, i) =>
        typeof page === 'string' ? (
          <span key={`ellipsis-${i}`} className="px-2 text-muted-foreground">
            ...
          </span>
        ) : (
          <Button
            key={page}
            variant={currentPage === page ? 'default' : 'outline'}
            size="sm"
            asChild
          >
            <Link href={getPageUrl(page)}>{page}</Link>
          </Button>
        )
      )}

      <Button
        variant="outline"
        size="sm"
        disabled={currentPage === totalPages}
        asChild={currentPage !== totalPages}
      >
        {currentPage === totalPages ? (
          <span className="flex items-center gap-1">
            Next <ChevronRight className="size-4" />
          </span>
        ) : (
          <Link href={getPageUrl(currentPage + 1)} className="flex items-center gap-1">
            Next <ChevronRight className="size-4" />
          </Link>
        )}
      </Button>
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add components/ui/pagination.tsx
git commit -m "feat: add pagination UI component"
```

---

### Task 4: Update Products Page with Pagination, Sidebar Scroll, and Wire Everything Together

**Files:**
- Modify: `app/products/page.tsx`

- [ ] **Step 1: Replace `app/products/page.tsx` with the full updated version**

Replace the entire file content with:

```tsx
import Link from 'next/link';
import { Suspense } from 'react';
import { ChevronRight } from 'lucide-react';
import { fetchProducts, fetchCategories, fetchProductsByCategory } from '@/lib/api';
import { ProductGrid } from '@/components/product/product-grid';
import { ProductSort } from '@/components/product/product-sort';
import { Pagination } from '@/components/ui/pagination';
import { Badge } from '@/components/ui/badge';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

const ITEMS_PER_PAGE = 12;

export async function generateMetadata({ searchParams }: ProductsPageProps): Promise<Metadata> {
  const params = await searchParams;
  const category = params.category;
  
  if (category) {
    const formattedCategory = category.charAt(0).toUpperCase() + category.slice(1);
    return {
      title: `${formattedCategory} | Products | E-Commerce Store`,
      description: `Shop our selection of ${category} products.`,
    };
  }

  return {
    title: 'All Products | E-Commerce Store',
    description: 'Browse our extensive collection of products across various categories.',
  };
}

interface ProductsPageProps {
  searchParams: Promise<{ category?: string; sort?: string; page?: string }>;
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const params = await searchParams;
  const category = params.category;
  const sort = params.sort;
  const page = parseInt(params.page || '1', 10);

  const [categories, result] = await Promise.all([
    fetchCategories(),
    category
      ? fetchProductsByCategory(category, page, ITEMS_PER_PAGE)
      : fetchProducts(page, ITEMS_PER_PAGE),
  ]);

  const products = result.products;
  const total = result.total;
  const totalPages = Math.ceil(total / ITEMS_PER_PAGE);

  let sortedProducts = [...products];

  if (sort === 'price-asc') {
    sortedProducts.sort((a, b) => a.price - b.price);
  } else if (sort === 'price-desc') {
    sortedProducts.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    sortedProducts.sort((a, b) => b.rating.rate - a.rating.rate);
  }

  const baseUrl = category ? `/products?category=${encodeURIComponent(category)}` : '/products';

  return (
    <div className="container px-4 py-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="size-4" />
        <span className="text-foreground">Products</span>
        {category && (
          <>
            <ChevronRight className="size-4" />
            <span className="text-foreground capitalize">{category.replace("men's", "men's").replace("women's", "women's")}</span>
          </>
        )}
      </nav>

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Sidebar - Categories */}
        <aside className="w-full shrink-0 lg:w-56">
          <div className="sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto space-y-6">
            <div>
              <h3 className="mb-3 font-semibold">Categories</h3>
              <ul className="space-y-2">
                <li>
                  <Link
                    href="/products"
                    className={`block rounded px-3 py-2 text-sm transition-colors ${
                      !category ? 'bg-muted font-medium' : 'hover:bg-muted'
                    }`}
                  >
                    All Products
                  </Link>
                </li>
                {categories.map((cat) => (
                  <li key={cat}>
                    <Link
                      href={`/products?category=${encodeURIComponent(cat)}`}
                      className={`block rounded px-3 py-2 text-sm capitalize transition-colors ${
                        category === cat ? 'bg-muted font-medium' : 'hover:bg-muted'
                      }`}
                    >
                      {cat.replace("men's", "men's").replace("women's", "women's")}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {category && (
              <div>
                <Badge variant="outline" asChild>
                  <Link href="/products">Clear filter</Link>
                </Badge>
              </div>
            )}
          </div>
        </aside>

        {/* Main Content */}
        <div className="flex-1">
          {/* Header */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-bold">
                {category ? (
                  <span className="capitalize">{category.replace("men's", "Men's").replace("women's", "Women's")}</span>
                ) : (
                  'All Products'
                )}
              </h1>
              <p className="text-sm text-muted-foreground">
                {total} products{totalPages > 1 && ` · Page ${page} of ${totalPages}`}
              </p>
            </div>

            {/* Sort */}
            <ProductSort initialSort={sort} />
          </div>

          {/* Products Grid */}
          {sortedProducts.length > 0 ? (
            <>
              <ProductGrid products={sortedProducts} />
              <Pagination currentPage={page} totalPages={totalPages} baseUrl={baseUrl} />
            </>
          ) : (
            <div className="py-12 text-center text-muted-foreground">
              No products found in this category.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify the build compiles**

Run:
```bash
npx next build
```
Expected: Build completes successfully with no TypeScript errors.

- [ ] **Step 3: Commit**

```bash
git add app/products/page.tsx
git commit -m "feat: wire up pagination, fix sidebar scroll, update products page"
```

---

## Self-Review

1. **Spec coverage:**
   - Pagination (12 per page, server-side) → Task 1 (backend), Task 2 (API), Task 3 (UI), Task 4 (wiring) ✅
   - Category sidebar independent scroll → Task 4 (`max-h-[calc(100vh-8rem)] overflow-y-auto`) ✅
   - Uniform card heights → Task 2 (`h-full`, `flex flex-col`, `mt-auto`) ✅

2. **Placeholder scan:** None found. All code is complete with exact file contents.

3. **Type consistency:** `PaginatedProducts` type defined in `lib/types.ts` and used in `lib/api.ts`. Backend returns `{ products, total, skip, limit }` matching the frontend interface. Page numbers use `number` type consistently. `baseUrl` preserves existing query params (category) when building pagination links.
