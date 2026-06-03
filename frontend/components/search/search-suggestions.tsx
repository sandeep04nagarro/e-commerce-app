'use client';

import { useEffect, useRef } from 'react';
import Link from 'next/link';
import { Search, LoaderCircle } from 'lucide-react';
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

  if (query.length < 2) return null;
  if (!isLoading && results.length === 0) return null;

  return (
    <div
      ref={ref}
      className="absolute top-full left-0 right-0 z-50 mt-1 rounded-lg border bg-background shadow-lg"
    >
      {isLoading ? (
        <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" />
          Searching...
        </div>
      ) : (
        <>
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
        </>
      )}
    </div>
  );
}
