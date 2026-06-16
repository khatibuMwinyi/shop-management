import { SkeletonPageHeader, SkeletonTable } from "@/components/skeletons";

export default function Loading() {
  return (
    <>
      <SkeletonPageHeader withAction />
      <SkeletonTable cols={5} />
    </>
  );
}
