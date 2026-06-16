import { type ReactNode } from "react";

export type Column<T> = {
  key: string;
  label: string;
  render: (row: T) => ReactNode;
  hideOn?: "sm" | "md";
  className?: string;
  thClassName?: string;
};

type Props<T> = {
  columns: Column<T>[];
  data: T[];
  cardTitle?: string;
  emptyMessage?: string;
  keyExtractor: (row: T) => string;
};

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  cardTitle,
  emptyMessage = "No data.",
  keyExtractor,
}: Props<T>) {
  if (data.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-on-surface-variant">
        {emptyMessage}
      </p>
    );
  }

  return (
    <>
      {/* Desktop table — hidden on small screens */}
      <table className="hidden w-full text-sm md:table">
        <thead>
          <tr className="label-caps text-left text-on-surface-variant">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`py-3 px-3 align-middle ${col.hideOn === "md" ? "hidden md:table-cell" : ""} ${col.thClassName ?? ""}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr
              key={keyExtractor(row)}
              className="border-t border-outline-variant/40"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`py-3 px-3 align-middle ${col.hideOn === "md" ? "hidden md:table-cell" : ""} ${col.className ?? ""}`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Mobile cards — shown only on small screens */}
      <div className="flex flex-col gap-3 md:hidden">
        {data.map((row) => (
          <div
            key={keyExtractor(row)}
            className="neu-raised-sm rounded-xl p-4"
          >
            {cardTitle && row[cardTitle] ? (
              <p className="mb-2 text-sm font-semibold text-on-surface">
                {String(row[cardTitle])}
              </p>
            ) : null}
            <div className="flex flex-col gap-1.5">
              {columns.map((col) => (
                <div
                  key={col.key}
                  className={`flex items-center justify-between gap-2 text-sm ${
                    col.hideOn === "md" ? "hidden md:flex" : ""
                  }`}
                >
                  <span className="label-caps shrink-0 text-on-surface-variant">
                    {col.label}
                  </span>
                  <span className="font-medium text-on-surface">
                    {col.render(row)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
