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
            {(isLoading || results.length > 0) && (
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
