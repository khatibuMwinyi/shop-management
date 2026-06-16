"use client";

type Props = {
  categories: { id: number; name: string }[];
  active: string | null;
  onChange: (categoryId: string | null) => void;
};

export function CategoryTabs({ categories, active, onChange }: Props) {
  return (
    <div className="mb-4 flex flex-wrap gap-2">
      <button
        onClick={() => onChange(null)}
        className={`rounded-full px-4 py-2 text-xs font-bold transition ${
          active === null
            ? "neu-inset bg-primary text-on-primary"
            : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
        }`}
      >
        All Items
      </button>
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onChange(active === String(cat.id) ? null : String(cat.id))}
          className={`rounded-full px-4 py-2 text-xs font-bold transition ${
            active === String(cat.id)
              ? "neu-inset bg-primary text-on-primary"
              : "bg-surface-container-low text-on-surface-variant hover:bg-surface-container"
          }`}
        >
          {cat.name}
        </button>
      ))}
    </div>
  );
}
