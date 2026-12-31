import { formatKolkataDate } from "@/lib/kolkata-time";
import { nowMs } from "@/lib/repos";

export default function LastFetchedTag() {
  return (
    <span className="last-fetched-tag">
      Last fetched {formatKolkataDate(nowMs())} IST
    </span>
  );
}
