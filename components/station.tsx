"use client";

import { FloorChat } from "@/components/floor-chat";
import { LiveStateProvider } from "@/components/live-state";
import { ResidentProfiles } from "@/components/resident-profiles";
import { StationHeader } from "@/components/station-header";

export function Station() {
  return (
    <LiveStateProvider>
      <StationHeader />
      <main className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-8 lg:grid-cols-2">
        <ResidentProfiles />
        <FloorChat />
      </main>
    </LiveStateProvider>
  );
}
