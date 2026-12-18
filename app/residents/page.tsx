import type { Metadata } from "next";
import { ResidentsView } from "@/components/residents-view";

export const metadata: Metadata = {
  title: "Residents · CarePilot",
};

export default function ResidentsPage() {
  return <ResidentsView />;
}
