import type { ReactNode } from "react";

export function SectionHeading({
  title,
  description,
  eyebrow,
  action,
}: Readonly<{
  title: string;
  description?: string;
  eyebrow?: string;
  action?: ReactNode;
}>) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-3xl">
        {eyebrow ? (
          <p className="mb-2 text-sm font-semibold tracking-[0.12em] text-accent uppercase">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="font-display text-3xl leading-tight font-semibold sm:text-4xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-3 text-base text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
