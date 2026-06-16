import { SkeletonPageHeader, SkeletonForm } from "@/components/skeletons";

export default function Loading() {
  return (
    <>
      <SkeletonPageHeader />
      <SkeletonForm fields={3} />
    </>
  );
}
