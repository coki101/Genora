import {
  Card,
  CardContent,
  CardHeader,
  CardTitle
} from "@genora/ui";

export default function App() {
  return (
    <main className="min-h-screen bg-background px-6 py-24 text-foreground">
      <section className="mx-auto w-full max-w-3xl">
        <p className="text-xs font-medium uppercase tracking-[0.3em] text-muted-foreground">
          Autonomous venture platform
        </p>
        <h1 className="mt-4 text-4xl font-semibold tracking-tight">GENORA</h1>
        <Card className="mt-10 border border-border">
          <CardHeader>
            <CardTitle>Technical foundation</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground">
              The application shell is ready. Product capabilities will be
              introduced in separate, verified development phases.
            </p>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
