import { type ReactNode } from "react";

export function NeuCard({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`neu-raised rounded-2xl p-6 ${className}`}>{children}</div>
  );
}

export function PageHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex items-start justify-between gap-4">
      <div>
        <h1 className="text-[22px] font-semibold leading-8 tracking-[-0.01em] text-on-surface">
          {title}
        </h1>
        {subtitle ? (
          <p className="mt-1 text-sm text-on-surface-variant">{subtitle}</p>
        ) : null}
      </div>
      {action}
    </div>
  );
}

export function CardHeader({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-4 flex items-start justify-between gap-4">
      <div>
        {eyebrow ? (
          <p className="label-caps text-on-surface-variant">{eyebrow}</p>
        ) : null}
        <h2 className="text-xl font-semibold text-on-surface">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function StatCard({
  label,
  value,
  delta,
  positive,
  tone = "neutral",
}: {
  label: string;
  value: string;
  delta?: string;
  positive?: boolean;
  tone?: "neutral" | "success" | "danger";
}) {
  const toneClass: Record<string, string> = {
    neutral: "",
    success: "bg-success-container text-on-success-container",
    danger: "bg-error-container text-on-error-container",
  };
  return (
    <NeuCard className={`p-5 ${toneClass[tone]}`}>
      <p
        className={`label-caps ${
          tone === "neutral" ? "text-on-surface-variant" : "opacity-80"
        }`}
      >
        {label}
      </p>
      <p className="mt-2 text-xl font-semibold tracking-[-0.01em]">
        {value}
      </p>
      {delta ? (
        <p
          className={`mt-1 text-sm font-medium ${
            tone !== "neutral"
              ? "opacity-90"
              : positive
              ? "text-success"
              : "text-danger"
          }`}
        >
          {delta}
        </p>
      ) : null}
    </NeuCard>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "success" | "danger" | "warning";
}) {
  const tones: Record<string, string> = {
    neutral: "text-on-surface-variant",
    success: "text-success",
    danger: "text-danger",
    warning: "text-tertiary",
  };
  return (
    <span
      className={`neu-inset inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${tones[tone]}`}
    >
      {children}
    </span>
  );
}
