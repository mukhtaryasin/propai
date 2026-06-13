// Sentry placeholder — configure SENTRY_DSN in production
export function captureException(error: unknown) {
  if (process.env.SENTRY_DSN) {
    console.error("[Sentry placeholder]", error);
  }
}
