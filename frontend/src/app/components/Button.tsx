import Link from "next/link";
import React from "react";

type Props = {
  children: React.ReactNode;
  variant?: "primary" | "ghost";
  ariaLabel?: string;
  asLink?: boolean;
  href?: string;
  onClick?: () => void;
  disabled?: boolean;
};

export default function Button({ children, variant = "primary", ariaLabel, asLink, href, onClick, disabled }: Props) {
  const base = "inline-flex items-center justify-center rounded-md px-5 py-2 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 transition-colors";
  const styles = variant === "primary" ? "bg-[var(--brand)] text-[var(--brand-contrast)] hover:bg-zinc-800/90" : "bg-transparent border border-zinc-300 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800";
  const cls = `${base} ${styles}`;
  if (asLink && href) return (<Link aria-label={ariaLabel} className={cls} href={href}>{children}</Link>);
  return (
    <button aria-label={ariaLabel} className={cls} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}