type SiteHeaderProps = {
  active: "public" | "treasury";
  publicHref: string;
  treasuryHref: string;
};

export function SiteHeader({ active, publicHref, treasuryHref }: SiteHeaderProps) {
  return (
    <header className="border-b border-border">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-6 px-6 py-5">
        <a href={publicHref} className="flex items-center gap-3 text-sm font-semibold tracking-[0.18em]">
          <span className="flex size-8 items-center justify-center rounded-lg border border-accent/40 bg-accent/10 text-accent">G</span>
          GENORA
        </a>
        <nav aria-label="Main navigation" className="flex items-center gap-5 text-sm">
          <a href={publicHref} aria-current={active === "public" ? "page" : undefined} className={active === "public" ? "text-foreground" : "text-muted-foreground hover:text-foreground"}>
            Public
          </a>
          <a href={treasuryHref} aria-current={active === "treasury" ? "page" : undefined} className={active === "treasury" ? "text-foreground" : "text-muted-foreground hover:text-foreground"}>
            Treasury
          </a>
        </nav>
      </div>
    </header>
  );
}
