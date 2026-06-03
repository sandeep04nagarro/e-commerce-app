import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="container px-4 py-8">
      <Skeleton className="h-10 w-48 mb-8" />

      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="rounded-lg border p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-2">
                <Skeleton className="h-5 w-40" />
                <Skeleton className="h-4 w-24" />
              </div>
              <div className="flex flex-col items-end gap-2">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-24" />
              </div>
            </div>
            <div className="mt-6 flex gap-4">
              {[...Array(3)].map((_, j) => (
                <Skeleton key={j} className="h-16 w-16 rounded border" />
              ))}
            </div>
            <div className="mt-6 flex justify-end">
              <Skeleton className="h-10 w-32" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
