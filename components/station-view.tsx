"use client";

import { BriefingView } from "@/components/briefing-view";
import { IncidentColumn } from "@/components/incident-panel";

/** Beat one on the left, beats two and three on the right. */
export function StationView() {
  return (
    <div className="split">
      <IncidentColumn />
      <div className="sticky">
        <BriefingView />
      </div>
    </div>
  );
}
