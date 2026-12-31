import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, SiteHeader } from "@genora/ui";

type ApiState = "checking" | "connected" | "unavailable";

const treasuryUrl =
  import.meta.env.VITE_TREASURY_URL ??
  "https://genora-treasury.agent-arena.workers.dev";

export default function App() {
  const [apiState, setApiState] = useState<ApiState>("checking");

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/health", { signal: controller.signal, headers: { Accept: "application/json" } })
      .then((response) => {
        if (!response.ok) throw new Error("API unavailable");
        return response.json();
      })
      .then(() => setApiState("connected"))
      .catch(() => {
        if (!controller.signal.aborted) setApiState("unavailable");
      });

    return () => controller.abort();
  }, []);

  return (
    <main className="min-h-screen">
      <SiteHeader
        active="public"
        publicHref="/"
        treasuryHref={treasuryUrl}
      />
      <section className="mx-auto max-w-6xl px-6 pb-24 pt-24 sm:pt-32">
        <p className="eyebrow">AUTONOMOUS VENTURE INFRASTRUCTURE</p>
        <h1 className="mt-6 max-w-4xl text-5xl font-semibold leading-[1.05] tracking-[-0.055em] sm:text-7xl">
          From opportunity
          <span className="block text-accent">to operating venture.</span>
        </h1>
        <p className="mt-7 max-w-2xl text-lg leading-8 text-muted-foreground">
          GENORA is building the infrastructure to discover, create and operate
          digital ventures through coordinated systems and transparent capital.
        </p>
        <div className="mt-10 flex flex-wrap items-center gap-3">
          <a className="button-primary" href={treasuryUrl}>
            Open Treasury <span aria-hidden="true">↗</span>
          </a>
          <span className="status-pill" role="status">
            <span className={apiState === "connected" ? "status-dot status-dot-ok" : "status-dot"} />
            {apiState === "checking"
              ? "Connecting to API"
              : apiState === "connected"
                ? "API and database connected"
                : "API connection unavailable"}
          </span>
        </div>
        <div className="mt-20 grid gap-4 md:grid-cols-3">
          <Card className="surface-card">
            <CardHeader><CardTitle>Discover</CardTitle></CardHeader>
            <CardContent><p className="text-muted-foreground">Identify unmet needs and evaluate opportunities.</p></CardContent>
          </Card>
          <Card className="surface-card">
            <CardHeader><CardTitle>Build</CardTitle></CardHeader>
            <CardContent><p className="text-muted-foreground">Turn validated ideas into useful digital products.</p></CardContent>
          </Card>
          <Card className="surface-card">
            <CardHeader><CardTitle>Operate</CardTitle></CardHeader>
            <CardContent><p className="text-muted-foreground">Coordinate execution, governance and capital.</p></CardContent>
          </Card>
        </div>
      </section>
      <footer className="mx-auto flex max-w-6xl flex-wrap justify-between gap-3 border-t border-border px-6 py-7 text-xs text-muted-foreground">
        <span>GENORA</span>
        <span>Public interface · {new Date().getFullYear()}</span>
      </footer>
    </main>
  );
}
