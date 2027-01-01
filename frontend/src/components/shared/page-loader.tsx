import { Skeleton } from "@/components/ui/skeleton";

export function PageLoader() {
  return (
    <div
      className="space-y-6"
      role="status"
      aria-label="Loading page"
    >
      <div className="space-y-2">
        <Skeleton className="h-9 w-48" />
        <Skeleton className="h-4 w-72 max-w-full" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <Skeleton
            key={index}
            className="h-32 w-full"
          />
        ))}
      </div>

      <Skeleton className="h-64 w-full" />
    </div>
  );
}