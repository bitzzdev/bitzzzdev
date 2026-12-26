/**
 * Normalize DNS gallery URL for serving from main portfolio public directory.
 * DNS serves static files at /public/images/, /public/json/, /public/mds/.
 * Prepends DNS deployment base URL to construct full absolute URLs.
 * Pure string function - safe for server components (uses process.env).
 */
export function dnsUrl(url: string | undefined): string {
  if (!url) return ''
  const base = process.env.DNS_DEPLOYMENT_URL || ''
  // If URL is already absolute, use as-is unless it points to a stale
  // DNS origin (e.g. devdns.vercel.app after migrating to dns-umber).
  // In that case rewrite the origin to the current DNS_DEPLOYMENT_URL
  // so images still resolve after a DNS deployment move.
  if (url.startsWith('http://') || url.startsWith('https://')) {
    if (base) {
      try {
        const urlObj = new URL(url)
        const baseObj = new URL(base)
        if (urlObj.origin !== baseObj.origin) {
          urlObj.protocol = baseObj.protocol
          urlObj.host = baseObj.host
          return urlObj.toString()
        }
      } catch {
        // fall through to return as-is
      }
    }
    return url
  }
  return base + url
}
