import Link from 'next/link';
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

        <div className="flex-1">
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

            <ProductSort initialSort={sort} />
          </div>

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
