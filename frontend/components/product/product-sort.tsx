'use client';

import { useRouter, useSearchParams } from 'next/navigation';

interface ProductSortProps {
  initialSort?: string;
}

export function ProductSort({ initialSort = '' }: ProductSortProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const handleSortChange = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value) {
      params.set('sort', value);
    } else {
      params.delete('sort');
    }
    router.push(`?${params.toString()}`);
  };

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="sort" className="text-sm text-muted-foreground">
        Sort by:
      </label>
      <select
        id="sort"
        className="rounded-md border bg-background px-3 py-2 text-sm"
        defaultValue={initialSort}
        onChange={(e) => handleSortChange(e.target.value)}
      >
        <option value="">Default</option>
        <option value="price-asc">Price: Low to High</option>
        <option value="price-desc">Price: High to Low</option>
        <option value="rating">Highest Rated</option>
      </select>
    </div>
  );
}
