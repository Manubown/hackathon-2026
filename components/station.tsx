"use client";

import { BriefingView } from "@/components/briefing-view";
import { FloorChat } from "@/components/floor-chat";
import { ObservationForm } from "@/components/observation-form";
import { IncidentPanel } from "@/components/incident-panel";
import { LiveStateProvider } from "@/components/live-state";
import { ResidentProfiles } from "@/components/resident-profiles";
import { StationHeader } from "@/components/station-header";

export function Station() {
  return (
    <LiveStateProvider>
      <StationHeader />
      <main className="station-main">
        <div className="station-beats">
          <IncidentPanel />
          <BriefingView />
        </div>
        <ObservationForm />
        <div className="station-floor">
          <ResidentProfiles />
          <FloorChat />
        </div>
      </main>
    </LiveStateProvider>
  );
}
