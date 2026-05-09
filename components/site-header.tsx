import Link from "next/link";
import { AuthButton } from "@/components/auth-button";
import { cn } from "@/lib/utils";

const links = [
  { href: "/book", label: "Universe" },
  { href: "/book/read", label: "Read Canon" },
  { href: "/book/submit", label: "Submit Chapter" },
  { href: "/book/vote", label: "Vote" },
  { href: "/book/results", label: "Results" },
];

export function SiteHeader({ className }: { className?: string }) {
  return (
    <header
      className={cn(
        "sticky top-0 z-40 border-b border-border/60 bg-background/70 backdrop-blur-md",
        className
      )}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4">
        <Link href="/" className="group flex items-center gap-2">
          <span className="font-display text-2xl tracking-tight text-foreground transition-colors group-hover:text-canon-blue">
            Canon
          </span>
          <span className="hidden rounded-full border border-border/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground sm:inline">
            Beta
          </span>
        </Link>
        <nav className="hidden flex-1 items-center justify-center gap-6 md:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <AuthButton />
        </div>
      </div>
      <div className="border-t border-border/40 md:hidden">
        <div className="mx-auto flex max-w-6xl gap-3 overflow-x-auto px-4 py-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="whitespace-nowrap rounded-full border border-border/60 px-3 py-1 text-xs text-muted-foreground"
            >
              {l.label}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
