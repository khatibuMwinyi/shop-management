import { Skeleton } from "@/components/Skeleton";
import { NeuCard } from "@/components/ui";

export function SkeletonPageHeader({ withAction = false }: { withAction?: boolean }) {
  return (
    <div className="mb-6 flex items-start justify-between gap-4">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-64" />
      </div>
      {withAction ? <Skeleton className="h-10 w-36 shrink-0" /> : null}
    </div>
  );
}

export function SkeletonStatCards({
  count,
  gridClassName = "grid grid-cols-2 gap-5 sm:grid-cols-3 xl:grid-cols-4",
}: {
  count: number;
  gridClassName?: string;
}) {
  return (
    <div className={gridClassName}>
      {Array.from({ length: count }, (_, i) => (
        <NeuCard key={i} className="p-5">
          <Skeleton className="h-3 w-20" />
          <Skeleton className="mt-3 h-6 w-24" />
          <Skeleton className="mt-2 h-3 w-16" />
        </NeuCard>
      ))}
    </div>
  );
}

export function SkeletonTable({ cols, rows = 5 }: { cols: number; rows?: number }) {
  return (
    <NeuCard>
      <div className="mb-4 flex flex-col gap-2">
        <Skeleton className="h-3 w-16" />
        <Skeleton className="h-5 w-40" />
      </div>

      <div className="hidden md:block">
        <div className="flex gap-4 border-b border-outline-variant/40 pb-3">
          {Array.from({ length: cols }, (_, i) => (
            <Skeleton key={i} className="h-3 flex-1" />
          ))}
        </div>
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="flex gap-4 border-t border-outline-variant/40 py-3">
            {Array.from({ length: cols }, (_, c) => (
              <Skeleton key={c} className="h-4 flex-1" />
            ))}
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-3 md:hidden">
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="neu-raised-sm rounded-xl p-4">
            <Skeleton className="mb-3 h-4 w-32" />
            <div className="flex flex-col gap-2">
              {Array.from({ length: Math.min(cols, 4) }, (_, c) => (
                <Skeleton key={c} className="h-3 w-full" />
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 flex items-center justify-center gap-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-9 w-9" />
        ))}
      </div>
    </NeuCard>
  );
}

export function SkeletonForm({ fields }: { fields: number }) {
  return (
    <NeuCard className="max-w-xl">
      <div className="mb-4 flex flex-col gap-2">
        <Skeleton className="h-3 w-24" />
        <Skeleton className="h-5 w-40" />
      </div>
      <div className="flex flex-col gap-5">
        {Array.from({ length: fields }, (_, i) => (
          <div key={i} className="flex flex-col gap-2">
            <Skeleton className="h-3 w-24" />
            <Skeleton className="h-12 w-full" />
          </div>
        ))}
        <Skeleton className="mt-2 h-12 w-32" />
      </div>
    </NeuCard>
  );
}
