import { ProductGridSkeleton } from "@/components/product/product-skeleton";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="container px-4 py-8">
      <div className="mb-8 space-y-2">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-5 w-32" />
      </div>
      <ProductGridSkeleton count={8} />
    </div>
  );
}
