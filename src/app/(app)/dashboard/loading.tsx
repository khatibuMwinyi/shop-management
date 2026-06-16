import { Skeleton } from "@/components/Skeleton";
import { NeuCard } from "@/components/ui";
import { SkeletonPageHeader, SkeletonStatCards, SkeletonTable } from "@/components/skeletons";

export default function Loading() {
  return (
    <>
      <SkeletonPageHeader />
      <SkeletonStatCards count={4} gridClassName="grid grid-cols-2 gap-5 sm:grid-cols-2 xl:grid-cols-4" />

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <NeuCard className="lg:col-span-2">
          <Skeleton className="h-65 w-full" />
        </NeuCard>
        <NeuCard>
          <Skeleton className="h-65 w-full" />
        </NeuCard>
        <NeuCard>
          <Skeleton className="h-65 w-full" />
        </NeuCard>
        <NeuCard>
          <Skeleton className="h-65 w-full" />
        </NeuCard>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SkeletonTable cols={4} />
        </div>
        <NeuCard>
          <Skeleton className="mb-4 h-5 w-32" />
          <div className="flex flex-col gap-3">
            {Array.from({ length: 6 }, (_, i) => (
              <div key={i} className="flex items-center justify-between gap-3">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-6 w-16" />
              </div>
            ))}
          </div>
        </NeuCard>
      </div>
    </>
  );
}
