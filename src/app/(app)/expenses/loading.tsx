import { SkeletonPageHeader, SkeletonStatCards, SkeletonTable } from "@/components/skeletons";

export default function Loading() {
  return (
    <>
      <SkeletonPageHeader withAction />
      <SkeletonStatCards count={2} />
      <div className="mt-6">
        <SkeletonTable cols={4} />
      </div>
    </>
  );
}
