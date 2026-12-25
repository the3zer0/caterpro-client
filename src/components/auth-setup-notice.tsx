export function AuthSetupNotice({
  issues,
}: Readonly<{ issues: readonly string[] }>) {
  return (
    <section
      aria-labelledby="auth-setup-title"
      className="rounded-card border border-destructive/30 bg-destructive/5 p-5"
      role="alert"
    >
      <h2
        className="font-display text-xl font-semibold"
        id="auth-setup-title"
      >
        Authentication setup is incomplete
      </h2>
      <p className="mt-2 text-sm text-muted-foreground">
        Add the missing values to the client .env.local file and configure the
        server .env file. Restart both applications after updating them. Never
        share secret values in chat.
      </p>
      <ul className="mt-4 list-inside list-disc space-y-2 text-sm">
        {issues.map((issue) => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
    </section>
  );
}
