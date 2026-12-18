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
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8">
        <IncidentPanel />
        <BriefingView />
        <ObservationForm />
        <div className="grid gap-8 lg:grid-cols-2">
          <ResidentProfiles />
          <FloorChat />
        </div>
      </main>
    </LiveStateProvider>
  );
}
