/** Gallery snapshots contain a portfolio-relative path or an external URL. */
export function dnsUrl(url: string | undefined): string {
  return url ?? '';
}
