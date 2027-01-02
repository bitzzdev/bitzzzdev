"use client";

import { useState } from "react";
import LastFetchedTag from "@/components/LastFetchedTag";
import DevGraph from "@bitzzdev/devshowoff";

interface ContributionGraphProps {
  archived: boolean;
  fetchedAt: number;
  data: { date: string; value: number }[];
}

export function ContributionGraph({ data, archived, fetchedAt }: ContributionGraphProps) {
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
          <LastFetchedTag fetchedAt={fetchedAt} />
          <span className="am-eyebrow">/ACTIVITY</span>
          <h2 className="am-h2" id="contribution-heading">
            Contribution Graph
          </h2>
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
