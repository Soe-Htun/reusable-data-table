// Helpers that let the mock services behave like real endpoints. Each service
// encodes its payload into a `data:` URL and fetches it through the shared
// `http` client — so the client is genuinely exercised and the switch to a real
// API is just replacing the URL.

/** Encode any payload as a fetchable `data:` JSON URL. */
export function toDataUrl(payload: unknown): string {
  return `data:application/json,${encodeURIComponent(JSON.stringify(payload))}`;
}

/** Resolve after `ms` — models network latency. */
export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Random latency within a bounded band. */
export function latency(min = 500, max = 1100): number {
  return min + Math.floor(Math.random() * (max - min));
}
