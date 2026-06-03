# Search Autocomplete & Debounce Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the header search icon with a debounced search bar that shows autocomplete suggestions as the user types.

**Architecture:** A `SearchBar` client component in the header uses a `useDebounce` hook to wait 350ms before calling a new lightweight `/search/suggestions` backend endpoint. Results appear in a `SearchSuggestions` dropdown below the input with keyboard navigation. On Enter or "View all", the user navigates to the existing `/search?q=...` page.

**Tech Stack:** Next.js 15 (App Router), React 19, FastAPI (Python), lucide-react icons, shadcn/ui Input component

---

### Task 1: Create useDebounce hook

**Files:**
- Create: `hooks/use-debounce.ts`

- [ ] **Step 1: Create the hooks directory and useDebounce file**

```bash
mkdir -p hooks
```

- [ ] **Step 2: Write useDebounce**

```typescript
'use client';

import { useState, useEffect } from 'react';

export function useDebounce<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
```

- [ ] **Step 3: Verify the file was created**

Run: `ls -la hooks/use-debounce.ts`
Expected: file exists, non-empty

---

### Task 2: Add SuggestionProduct type

**Files:**
- Modify: `lib/types.ts`

- [ ] **Step 1: Add SuggestionProduct type at the end of the file**

Edit `lib/types.ts` to add after the `PaginatedProducts` interface:

```typescript
export interface SuggestionProduct {
  id: number;
  title: string;
  price: number;
  image: string;
}
```

---

### Task 3: Add searchSuggestions API function

**Files:**
- Modify: `lib/api.ts`

- [ ] **Step 1: Import SuggestionProduct type**

Edit the import line in `lib/api.ts`:
```
import { Product, PaginatedProducts, Address, SavedCard, Order, ShippingAddress, User, CartItem, SuggestionProduct } from './types';
```

- [ ] **Step 2: Add searchSuggestions function after searchProducts**

```typescript
export async function searchSuggestions(query: string): Promise<SuggestionProduct[]> {
  const res = await fetchWithRetry(`${BASE_URL}/search/suggestions?q=${encodeURIComponent(query)}`);
  return res.json();
}
```

---

### Task 4: Add backend /search/suggestions endpoint

**Files:**
- Modify: `backend/schemas.py`
- Modify: `backend/main.py`

- [ ] **Step 1: Add SuggestionProduct schema in backend/schemas.py**

Add after the `Product` class:
```python
class SuggestionProduct(BaseModel):
    id: int
    title: str
    price: float
    image: str
```

- [ ] **Step 2: Extract shared search function in backend/main.py**

Add this helper function before the existing `/search` endpoint:
```python
def _match_products(products: list, query: str) -> list:
    """Filter products by substring match on title or description."""
    q = query.lower()
    return [p for p in products if q in p.title.lower() or q in p.description.lower()]
```

- [ ] **Step 3: Refactor existing /search to use the shared helper**

Replace the existing `/search` endpoint body:
```python
@app.get("/search", response_model=List[Product])
async def search_products(q: str):
    try:
        all_result = await product_service.get_all_products(0, 100)
    except (httpx.ConnectTimeout, httpx.ConnectError, httpx.ReadTimeout) as e:
        raise HTTPException(status_code=503, detail=f"Search service temporarily unavailable: {str(e)}")
    return _match_products(all_result["products"], q)
```

- [ ] **Step 4: Add /search/suggestions endpoint**

Add after the `/search` endpoint:
```python
@app.get("/search/suggestions", response_model=List[SuggestionProduct])
async def search_suggestions(q: str):
    try:
        all_result = await product_service.get_all_products(0, 100)
    except (httpx.ConnectTimeout, httpx.ConnectError, httpx.ReadTimeout) as e:
        raise HTTPException(status_code=503, detail=f"Search service temporarily unavailable: {str(e)}")
    matched = _match_products(all_result["products"], q)
    return [
        SuggestionProduct(id=p.id, title=p.title, price=p.price, image=p.image)
        for p in matched[:8]
    ]
```

---

### Task 5: Create SearchSuggestions dropdown component

**Files:**
- Create: `components/search/search-suggestions.tsx`

- [ ] **Step 1: Create the directory**

```bash
mkdir -p components/search
```

- [ ] **Step 2: Write SearchSuggestions component**

```tsx
'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search } from 'lucide-react';
import type { SuggestionProduct } from '@/lib/types';

interface SearchSuggestionsProps {
  query: string;
  results: SuggestionProduct[];
  isLoading: boolean;
  selectedIndex: number;
  onSelect: (product: SuggestionProduct) => void;
  onClose: () => void;
}

export function SearchSuggestions({
  query,
  results,
  isLoading,
  selectedIndex,
  onSelect,
  onClose,
}: SearchSuggestionsProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) {
        onClose();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [onClose]);

  if (query.length < 2 || results.length === 0) return null;

  return (
    <div
      ref={ref}
      className="absolute top-full left-0 right-0 z-50 mt-1 rounded-lg border bg-background shadow-lg"
    >
      <div className="py-1">
        {results.map((product, index) => (
          <button
            key={product.id}
            onClick={() => onSelect(product)}
            onMouseDown={(e) => e.preventDefault()}
            className={`flex w-full items-center gap-3 px-3 py-2 text-left text-sm transition-colors ${
              index === selectedIndex ? 'bg-muted' : 'hover:bg-muted'
            }`}
          >
            <img
              src={product.image}
              alt={product.title}
              className="size-10 rounded object-cover"
            />
            <div className="flex-1 min-w-0">
              <p className="truncate font-medium">{product.title}</p>
              <p className="text-muted-foreground">${product.price.toFixed(2)}</p>
            </div>
          </button>
        ))}
      </div>
      <div className="border-t px-3 py-2">
        <Link
          href={`/search?q=${encodeURIComponent(query)}`}
          onClick={onClose}
          className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <Search className="size-4" />
          View all results for &quot;{query}&quot;
        </Link>
      </div>
    </div>
  );
}
```

---

### Task 6: Create SearchBar component

**Files:**
- Create: `components/search/search-bar.tsx`

- [ ] **Step 1: Write SearchBar component**

```tsx
'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { searchSuggestions } from '@/lib/api';
import { useDebounce } from '@/hooks/use-debounce';
import { SearchSuggestions } from './search-suggestions';
import type { SuggestionProduct } from '@/lib/types';

export function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [isMobileExpanded, setIsMobileExpanded] = useState(false);
  const [results, setResults] = useState<SuggestionProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const debouncedQuery = useDebounce(query, 350);

  const fetchSuggestions = useCallback(async (q: string) => {
    if (q.length < 2) {
      setResults([]);
      return;
    }
    setIsLoading(true);
    try {
      const data = await searchSuggestions(q);
      setResults(data);
      setSelectedIndex(-1);
    } catch {
      setResults([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSuggestions(debouncedQuery);
  }, [debouncedQuery, fetchSuggestions]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/search?q=${encodeURIComponent(query.trim())}`);
      setIsOpen(false);
      setIsMobileExpanded(false);
    }
  };

  const handleSelect = (product: SuggestionProduct) => {
    router.push(`/product/${product.id}`);
    setIsOpen(false);
    setIsMobileExpanded(false);
    setQuery('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => Math.max(prev - 1, -1));
    } else if (e.key === 'Enter') {
      if (selectedIndex >= 0 && results[selectedIndex]) {
        handleSelect(results[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      setQuery('');
      inputRef.current?.blur();
    }
  };

  const handleClose = () => {
    setIsOpen(false);
  };

  const handleMobileOpen = () => {
    setIsMobileExpanded(true);
    setTimeout(() => inputRef.current?.focus(), 100);
  };

  const handleMobileClose = () => {
    setIsMobileExpanded(false);
    setQuery('');
    setResults([]);
  };

  // Desktop: visible search bar
  const searchInput = (
    <form onSubmit={handleSubmit} className="relative" onFocus={() => setIsOpen(true)}>
      <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        ref={inputRef}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Search products..."
        className="w-56 pl-8 pr-8"
      />
      {query && (
        <button
          type="button"
          onClick={() => { setQuery(''); setResults([]); inputRef.current?.focus(); }}
          className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      )}
      {isOpen && (
        <SearchSuggestions
          query={query}
          results={results}
          isLoading={isLoading}
          selectedIndex={selectedIndex}
          onSelect={handleSelect}
          onClose={handleClose}
        />
      )}
    </form>
  );

  return (
    <>
      {/* Desktop */}
      <div className="hidden md:block">{searchInput}</div>

      {/* Mobile */}
      <div className="md:hidden">
        {isMobileExpanded ? (
          <div className="absolute left-0 right-0 top-0 z-50 flex items-center gap-2 border-b bg-background p-2">
            <form onSubmit={handleSubmit} className="relative flex-1">
              <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Search products..."
                className="w-full pl-8 pr-8"
                autoFocus
              />
              {query && (
                <button
                  type="button"
                  onClick={() => { setQuery(''); setResults([]); }}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="size-4" />
                </button>
              )}
            </form>
            <Button variant="ghost" size="icon" onClick={handleMobileClose} aria-label="Close search">
              <X className="size-5" />
            </Button>
            {query && (
              <SearchSuggestions
                query={query}
                results={results}
                isLoading={isLoading}
                selectedIndex={selectedIndex}
                onSelect={handleSelect}
                onClose={handleClose}
              />
            )}
          </div>
        ) : (
          <Button variant="ghost" size="icon" onClick={handleMobileOpen} aria-label="Search">
            <Search className="size-5" />
          </Button>
        )}
      </div>
    </>
  );
}
```

---

### Task 7: Update Header with SearchBar

**Files:**
- Modify: `components/layout/header.tsx`

- [ ] **Step 1: Add SearchBar import**

After the existing imports, add:
```typescript
import { SearchBar } from '@/components/search/search-bar';
```

- [ ] **Step 2: Remove the search icon import and old search link**

Remove the import for `Search` from lucide-react (or keep it if used elsewhere — actually it's used for the search icon link, which we're replacing). Remove the entire search link block:

Delete:
```tsx
          <Link href="/search" onClick={closeMenu}>
            <Button variant="ghost" size="icon" aria-label="Search">
              <Search className="size-5" />
            </Button>
          </Link>
```

And replace with:
```tsx
          <SearchBar />
```

- [ ] **Step 3: Ensure the Search import from lucide-react is removed**

If Search was only used for the search icon, remove it from the import line:
```
import { ShoppingCart, User, LogOut, Menu, X, Package } from 'lucide-react';
```

If it's still used elsewhere, keep it.

---

### Verification

- [ ] **Start the backend and frontend**

```bash
# Terminal 1: Backend
cd backend && uvicorn main:app --reload

# Terminal 2: Frontend
npm run dev
```

- [ ] **Manual verification checklist:**
  1. Open the app — search bar is visible on desktop header
  2. Type a query (≥2 chars) — autocomplete dropdown appears after 350ms
  3. Arrow keys navigate the suggestions
  4. Enter on a suggestion opens the product page
  5. Enter without selecting navigates to `/search?q=...`
  6. Escape closes the dropdown
  7. Click outside closes the dropdown
  8. On mobile (<md), tap search icon → full-width search appears
  9. On mobile, "X" button collapses the search
  10. Backend `/search` still works as before
