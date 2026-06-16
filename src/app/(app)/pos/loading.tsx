import { Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <div className="grid min-h-0 grid-cols-1 gap-5 pt-4 lg:h-[calc(100vh-9rem)] lg:grid-cols-[1fr_400px]">
      <div className="flex min-h-0 flex-col">
        <div className="mb-4 flex flex-wrap gap-2">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-8 w-20 rounded-full" />
          ))}
        </div>

        <div className="grid flex-1 grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }, (_, i) => (
            <Skeleton key={i} className="aspect-square w-full rounded-xl" />
          ))}
        </div>
      </div>

      <div className="neu-raised flex min-h-0 flex-col gap-4 rounded-2xl p-5">
        <div className="flex items-start justify-between gap-4">
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-4 w-16" />
        </div>
        <Skeleton className="flex-1 rounded-xl" />
        <Skeleton className="h-12 w-full rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg" />
      </div>
    </div>
  );
}
