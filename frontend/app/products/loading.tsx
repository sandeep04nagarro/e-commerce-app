import { ProductGridSkeleton } from "@/components/product/product-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="container px-4 py-8">
      {/* Breadcrumb Skeleton */}
      <div className="mb-6 flex items-center gap-2">
        <Skeleton className="h-4 w-12" />
        <div className="h-4 w-4 rounded-full bg-muted/50" />
        <Skeleton className="h-4 w-20" />
      </div>

      <div className="flex flex-col gap-8 lg:flex-row">
        {/* Sidebar Skeleton */}
        <aside className="w-full shrink-0 lg:w-56">
          <div className="space-y-6">
            <div>
              <Skeleton className="mb-3 h-5 w-24" />
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <Skeleton key={i} className="h-9 w-full" />
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content Skeleton */}
        <div className="flex-1">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <Skeleton className="h-8 w-48 mb-2" />
              <Skeleton className="h-4 w-24" />
            </div>
            <Skeleton className="h-10 w-40" />
          </div>

          <ProductGridSkeleton count={8} />
        </div>
      </div>
    </div>
  );
}
