import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, SiteHeader } from "@genora/ui";

type Session = { email: string; database: "connected"; application: string };

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/treasury/session", {
      signal: controller.signal,
      headers: { Accept: "application/json" }
    })
      .then(async (response) => {
        if (!response.ok) throw new Error(response.status === 401 ? "Access authentication required." : "Treasury service unavailable.");
        return response.json() as Promise<Session>;
      })
      .then(setSession)
      .catch((cause: unknown) => {
        if (!controller.signal.aborted) {
          setError(cause instanceof Error ? cause.message : "Treasury service unavailable.");
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <main className="min-h-screen">
      <SiteHeader
        active="treasury"
        publicHref="https://genora-public.agent-arena.workers.dev"
        treasuryHref="/"
      />
      <section className="mx-auto max-w-6xl px-6 pb-24 pt-16">
        <p className="eyebrow">PRIVATE WORKSPACE</p>
        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight">Treasury</h1>
            <p className="mt-3 text-muted-foreground">Restricted financial operations workspace.</p>
          </div>
          <span className="status-pill"><span className="status-dot status-dot-ok" /> Cloudflare Access protected</span>
        </div>

        {error ? (
          <Card className="surface-card mt-10 border-amber-400/30">
            <CardHeader><CardTitle>Access verification</CardTitle></CardHeader>
            <CardContent><p className="text-muted-foreground">{error}</p></CardContent>
          </Card>
        ) : session ? (
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <Card className="surface-card">
              <CardHeader><CardTitle>Authenticated identity</CardTitle></CardHeader>
              <CardContent><p className="font-medium">{session.email}</p></CardContent>
            </Card>
            <Card className="surface-card">
              <CardHeader><CardTitle>Database connection</CardTitle></CardHeader>
              <CardContent><p className="text-emerald-400">Connected to {session.application}</p></CardContent>
            </Card>
          </div>
        ) : (
          <Card className="surface-card mt-10">
            <CardContent><p className="text-muted-foreground">Verifying Access identity and database connection…</p></CardContent>
          </Card>
        )}
      </section>
    </main>
  );
}
