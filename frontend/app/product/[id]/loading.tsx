import { Skeleton } from "@/components/ui/skeleton";
import { ProductGridSkeleton } from "@/components/product/product-skeleton";

export default function Loading() {
  return (
    <div className="container px-4 py-8">
      {/* Breadcrumb Skeleton */}
      <div className="mb-8 flex items-center gap-2">
        <Skeleton className="h-4 w-12" />
        <div className="h-4 w-4 rounded-full bg-muted/50" />
        <Skeleton className="h-4 w-16" />
        <div className="h-4 w-4 rounded-full bg-muted/50" />
        <Skeleton className="h-4 w-32" />
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Image Skeleton */}
        <Skeleton className="aspect-square w-full rounded-lg" />

        {/* Info Skeleton */}
        <div className="space-y-6">
          <div className="space-y-3">
            <Skeleton className="h-6 w-24" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-3/4" />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-5 w-5 rounded-full" />
              ))}
            </div>
            <Skeleton className="h-5 w-32" />
          </div>

          <Skeleton className="h-10 w-32" />

          <div className="space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-2/3" />
          </div>

          <div className="flex gap-4">
            <Skeleton className="h-12 w-32" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>

      {/* Related Products Skeleton */}
      <section className="mt-16">
        <Skeleton className="mb-6 h-8 w-48" />
        <ProductGridSkeleton count={4} />
      </section>
    </div>
  );
}
