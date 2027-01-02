import { formatKolkataDate } from "@/lib/kolkata-time";
import { nowMs } from "@/lib/repos";

export default function LastFetchedTag({ fetchedAt = nowMs() }: { fetchedAt?: number }) {
  return (
    <span className="last-fetched-tag">
      Last fetched {formatKolkataDate(fetchedAt)} IST
    </span>
  );
}
