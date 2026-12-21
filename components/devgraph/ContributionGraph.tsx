"use client";

import { useEffect, useState } from "react";
import DevGraph from "@bitzzdev/devshowoff";

interface ContributionGraphProps {
  archived: boolean;
  data: { date: string; value: number }[];
}

export function ContributionGraph(initial: ContributionGraphProps) {
  const [activity, setActivity] = useState(initial);
  const { data, archived } = activity;
  const lastDate = data.at(-1)?.date;
  useEffect(() => {
    const request = new AbortController();
    let pending = false;
    let updatedAt = Date.now();

    async function refresh() {
      const now = Date.now();
      const today = new Date(now).toISOString().slice(0, 10);
      if (pending || (today === lastDate && now - updatedAt < 3600000)) return;
      pending = true;
      try {
        const response = await fetch("/api/contributions", { signal: request.signal });
        if (!response.ok) return;
        const latest: ContributionGraphProps = await response.json();
        if (!request.signal.aborted) {
          setActivity(latest);
          updatedAt = now;
        }
      } catch {
        // Keep the chart visible and retry on the next refresh.
      } finally {
        pending = false;
      }
    }

    void refresh();
    const timer = window.setInterval(refresh, 60000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      request.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [lastDate]);
  const [days, setDays] = useState(365);
  const period = data.slice(-days);
  return (
    <section
      className="am-section"
      id="contribution-graph"
      aria-labelledby="contribution-heading"
    >
      <div className="am-inner" style={{ paddingBottom: 32 }}>
        <div className="am-section-head">
          <span className="am-eyebrow">/ACTIVITY</span>
          <h2 className="am-h2" id="contribution-heading">
            Contribution Graph
          </h2>
          <p className="am-desc">
            {period.reduce((sum, point) => sum + point.value, 0)} contributions by
            @bitzzzdev
            <br />
            {period[0].date} – {data[data.length - 1].date}
            {archived && " · Snapshot (recent counts may be unavailable)"}
          </p>
        </div>
        <div style={{ paddingInline: "var(--text-inset)" }}>
          <DevGraph
            unit="contributions"
            data={data}
            style="Wave"
            variant="HD"
            theme="auto"
            defaultColor="#059669"
            animationMode="Auto"
            ui="Square"
            pickerType="tree"
            rangeDays={days}
            onRangeChange={setDays}
            weeklyForLongRanges
          />
        </div>
      </div>
    </section>
  );
}
