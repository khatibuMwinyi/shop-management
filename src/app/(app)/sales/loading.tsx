import { SkeletonPageHeader, SkeletonStatCards, SkeletonTable } from "@/components/skeletons";

export default function Loading() {
  return (
    <>
      <SkeletonPageHeader />
      <SkeletonStatCards count={3} />
      <div className="mt-6">
        <SkeletonTable cols={6} />
      </div>
    </>
  );
}
