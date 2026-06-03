import Link from 'next/link';
import { Button } from './button';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  baseUrl: string;
}

export function Pagination({ currentPage, totalPages, baseUrl }: PaginationProps) {
  if (totalPages <= 1 || currentPage < 1 || currentPage > totalPages) return null;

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
    if (currentPage > 3) pages.push('ellipsis-start');

    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }

    if (currentPage < totalPages - 2) pages.push('ellipsis-end');
    pages.push(totalPages);
  }

  return (
    <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-2">
      <Button
        variant="outline"
        size="sm"
        disabled={currentPage === 1}
        asChild={currentPage !== 1}
        aria-label="Previous page"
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
          <span key={page} className="px-2 text-muted-foreground" aria-hidden="true">
            ...
          </span>
        ) : (
          <Button
            key={page}
            variant={currentPage === page ? 'default' : 'outline'}
            size="sm"
            asChild
            aria-current={currentPage === page ? 'page' : undefined}
            aria-label={`Go to page ${page}`}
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
        aria-label="Next page"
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
    </nav>
  );
}
