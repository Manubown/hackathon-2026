"use client";

import type { ReactNode } from "react";
import { AssistantDock, AssistantProvider } from "@/components/assistant";
import { LiveStateProvider } from "@/components/live-state";
import { TopBar } from "@/components/top-bar";

/** One live floor, one assistant, shared by every view. */
export function AppShell({ children }: { children: ReactNode }) {
  return (
    <LiveStateProvider>
      <AssistantProvider>
        <TopBar />
        <main className="page">{children}</main>
        <AssistantDock />
      </AssistantProvider>
    </LiveStateProvider>
  );
}
