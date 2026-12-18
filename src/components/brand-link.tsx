import Link from "next/link";

export function BrandLink({ footer = false }: Readonly<{ footer?: boolean }>) {
  return (
    <Link
      aria-label="CaterPro home"
      className="inline-flex min-h-11 items-center gap-2.5 rounded-control focus-visible:outline-none"
      href="/"
    >
      <svg
        aria-hidden="true"
        className="size-10 shrink-0"
        fill="none"
        viewBox="0 0 40 40"
      >
        <rect
          height="38"
          rx="12"
          stroke="currentColor"
          strokeWidth="1.5"
          width="38"
          x="1"
          y="1"
        />
        <path
          d="M11 25.5h18M14 22.5a6 6 0 0 1 12 0m-9-9.5 3-3 3 3m-3-3v5"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.7"
        />
      </svg>
      <span
        className={`font-display text-2xl leading-none font-semibold ${
          footer ? "text-on-dark" : "text-foreground"
        }`}
      >
        CaterPro
      </span>
    </Link>
  );
}
