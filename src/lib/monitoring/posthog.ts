// PostHog placeholder — configure NEXT_PUBLIC_POSTHOG_KEY in production
export function trackEvent(_event: string, _properties?: Record<string, unknown>) {
  if (process.env.NEXT_PUBLIC_POSTHOG_KEY) {
    // PostHog integration placeholder
  }
}
