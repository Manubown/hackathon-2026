import type { Metadata } from "next";
import { TodayView } from "@/components/today-view";

export const metadata: Metadata = {
  title: "Today · CarePilot",
};

export default function TodayPage() {
  return <TodayView />;
}
