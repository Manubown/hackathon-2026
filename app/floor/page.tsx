import type { Metadata } from "next";
import { FloorPlan } from "@/components/floor-plan";

export const metadata: Metadata = {
  title: "Floor plan · CarePilot",
};

export default function FloorPage() {
  return <FloorPlan />;
}
