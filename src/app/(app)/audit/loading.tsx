import { SkeletonPageHeader, SkeletonTable } from "@/components/skeletons";

export default function Loading() {
  return (
    <>
      <SkeletonPageHeader />
      <SkeletonTable cols={5} />
    </>
  );
}
