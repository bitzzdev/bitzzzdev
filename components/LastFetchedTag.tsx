import { nowMs } from "@/lib/repos";

export default function LastFetchedTag() {
  return (
    <span className="last-fetched-tag">
      Last fetched {new Date(nowMs()).toLocaleDateString()}
    </span>
  );
}
