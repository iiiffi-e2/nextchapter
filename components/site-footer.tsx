import Link from "next/link";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-background/40 backdrop-blur-sm">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <p className="font-medium text-foreground/80">
          Canon — participatory storytelling.
        </p>
        <div className="flex flex-wrap gap-6">
          <Link href="/book" className="hover:text-foreground">
            Universe
          </Link>
          <span className="text-border">|</span>
          <span>No editors. The people decide.</span>
        </div>
      </div>
    </footer>
  );
}
