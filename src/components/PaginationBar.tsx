import Link from "next/link";

export function PaginationBar({
  currentPage,
  totalPages,
  basePath,
}: {
  currentPage: number;
  totalPages: number;
  basePath: string;
}) {
  if (totalPages <= 1) return null;

  function href(p: number) {
    return p === 1 ? basePath : `${basePath}?page=${p}`;
  }

  return (
    <div className="mt-4 flex items-center justify-center gap-2">
      {currentPage > 1 ? (
        <Link
          href={href(currentPage - 1)}
          className="neu-btn rounded-lg px-3 py-2 text-sm font-bold text-on-surface-variant"
        >
          Previous
        </Link>
      ) : (
        <span className="rounded-lg px-3 py-2 text-sm font-bold text-on-surface-variant/40">
          Previous
        </span>
      )}

      {Array.from({ length: totalPages }, (_, i) => i + 1)
        .filter((p) => {
          if (totalPages <= 7) return true;
          if (p === 1 || p === totalPages) return true;
          if (Math.abs(p - currentPage) <= 1) return true;
          return false;
        })
        .map((p, idx, arr) => {
          const showEllipsis = idx > 0 && p - arr[idx - 1] > 1;
          return (
            <span key={p} className="flex items-center gap-1">
              {showEllipsis ? (
                <span className="px-1 text-sm text-on-surface-variant/40">
                  &hellip;
                </span>
              ) : null}
              {p === currentPage ? (
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-sm font-bold text-on-primary">
                  {p}
                </span>
              ) : (
                <Link
                  href={href(p)}
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-sm font-bold text-on-surface-variant hover:bg-surface-container-high"
                >
                  {p}
                </Link>
              )}
            </span>
          );
        })}

      {currentPage < totalPages ? (
        <Link
          href={href(currentPage + 1)}
          className="neu-btn rounded-lg px-3 py-2 text-sm font-bold text-on-surface-variant"
        >
          Next
        </Link>
      ) : (
        <span className="rounded-lg px-3 py-2 text-sm font-bold text-on-surface-variant/40">
          Next
        </span>
      )}
    </div>
  );
}
