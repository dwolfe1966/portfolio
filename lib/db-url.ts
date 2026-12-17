export const DEFAULT_CONNECT_TIMEOUT_SECONDS = 10;

// Serverless Postgres (Neon) suspends when idle, and the first connection after a
// pause can take longer than Prisma's default 5 second connect timeout. Add a
// longer connect_timeout unless the connection string already sets one.
export function withConnectTimeout(
  url: string | undefined,
  seconds: number = DEFAULT_CONNECT_TIMEOUT_SECONDS
): string | undefined {
  if (!url) return url;
  if (/[?&]connect_timeout=/.test(url)) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}connect_timeout=${seconds}`;
}
