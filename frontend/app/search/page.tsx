import Link from 'next/link';
import { Search as SearchIcon, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { searchProducts } from '@/lib/api';
import { ProductGrid } from '@/components/product/product-grid';
import type { Metadata } from 'next';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Search Results | E-Commerce Store',
  description: 'Search for products in our store.',
};

interface SearchPageProps {
  searchParams: Promise<{ q?: string }>;
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q || '';

  const results = query ? await searchProducts(query) : [];

  return (
    <div className="container px-4 py-8">
      {/* Search Form */}
      <form className="mx-auto mb-8 max-w-xl">
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
          <Input
            name="q"
            placeholder="Search products..."
            defaultValue={query}
            className="pl-10 pr-10"
          />
          {query && (
            <Link href="/search" className="absolute right-3 top-1/2 -translate-y-1/2">
              <X className="size-5 text-muted-foreground" />
            </Link>
          )}
        </div>
        <Button type="submit" className="sr-only">
          Search
        </Button>
      </form>

      {/* Results */}
      {query ? (
        <div>
          <p className="mb-6 text-muted-foreground">
            {results.length} result{results.length !== 1 ? 's' : ''} for &quot;{query}&quot;
          </p>
          {results.length > 0 ? (
            <ProductGrid products={results} />
          ) : (
            <div className="py-12 text-center text-muted-foreground">
              No products found matching your search.
            </div>
          )}
        </div>
      ) : (
        <div className="py-12 text-center text-muted-foreground">
          <SearchIcon className="mx-auto mb-4 size-12 opacity-50" />
          <p>Enter a search term to find products</p>
        </div>
      )}
    </div>
  );
}