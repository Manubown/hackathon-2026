import type { Metadata } from "next";
import { DemoTrigger } from "@/components/demo-trigger";

export const metadata: Metadata = {
  title: "CarePilot phone trigger",
  description: "Send the simulated fall and start the shift briefing. Invented data.",
};

export default function TriggerPage() {
  return <DemoTrigger />;
}
