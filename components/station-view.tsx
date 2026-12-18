"use client";

import { BriefingView } from "@/components/briefing-view";
import { IncidentColumn } from "@/components/incident-panel";

/** Beat one on the left, beats two and three on the right. */
export function StationView() {
  return (
    <>
      <header className="page-head">
        <h1 className="page-title">Station</h1>
        <p>Falls and the shift briefing for this floor. Invented data.</p>
      </header>
      <div className="split">
        <IncidentColumn />
        <div className="sticky">
          <BriefingView />
        </div>
      </div>
    </>
  );
}
