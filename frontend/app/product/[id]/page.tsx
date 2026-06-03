import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, Star, ArrowLeft } from 'lucide-react';
import { fetchProduct, fetchProducts } from '@/lib/api';
import { AddToCart } from '@/components/product/add-to-cart';
import { Badge } from '@/components/ui/badge';
import { ProductGrid } from '@/components/product/product-grid';

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: ProductPageProps) {
  const { id } = await params;
  try {
    const product = await fetchProduct(id);
    return {
      title: `${product.title} | E-Commerce Store`,
      description: product.description.slice(0, 160),
    };
  } catch {
    return { title: 'Product Not Found' };
  }
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params;

  let product;
  try {
    product = await fetchProduct(id);
  } catch {
    notFound();
  }

  const allProducts = await fetchProducts();
  const relatedProducts = allProducts.products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="container px-4 py-8">
      {/* Breadcrumb */}
      <nav className="mb-8 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">Home</Link>
        <ChevronRight className="size-4" />
        <Link href="/products" className="hover:text-foreground">Products</Link>
        <ChevronRight className="size-4" />
        <span className="text-foreground truncate max-w-[200px]">{product.title}</span>
      </nav>

      {/* Product Detail */}
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image */}
        <div className="relative aspect-square rounded-lg border bg-muted/50 p-8">
          <Image
            src={product.image}
            alt={product.title}
            fill
            className="object-contain"
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
          />
        </div>

        {/* Info */}
        <div className="space-y-6">
          <div>
            <Badge variant="secondary" className="mb-3">
              {product.category}
            </Badge>
            <h1 className="text-3xl font-bold">{product.title}</h1>
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`size-5 ${
                    i < Math.floor(product.rating.rate)
                      ? 'fill-yellow-500 text-yellow-500'
                      : 'text-muted'
                  }`}
                />
              ))}
            </div>
            <span className="text-muted-foreground">
              {product.rating.rate} ({product.rating.count} reviews)
            </span>
          </div>

          <div className="text-3xl font-bold">${product.price.toFixed(2)}</div>

          <p className="text-muted-foreground leading-relaxed">
            {product.description}
          </p>

          <AddToCart product={product} />
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 text-2xl font-bold">Related Products</h2>
          <ProductGrid products={relatedProducts} />
        </section>
      )}
    </div>
  );
}