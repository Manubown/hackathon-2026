import type { CallPhase } from "@/lib/types";

/** The words the station uses for one pending handoff. */
export function askCopy(name: string, phase: CallPhase | undefined): {
  status: string;
  short: string;
  roster: string;
  protocol: string;
  heading: string;
} {
  if (phase === "talking") {
    return {
      status: `Talking with ${name}`,
      short: `talking with ${name}`,
      roster: "Talking",
      protocol: `Talking with ${name}`,
      heading: `Talking with ${name}`,
    };
  }
  if (phase === "calling") {
    return {
      status: `Calling ${name}`,
      short: `calling ${name}`,
      roster: "Calling",
      protocol: `Calling ${name}`,
      heading: `Calling ${name}`,
    };
  }
  return {
    status: `Asking ${name}`,
    short: `asking ${name}`,
    roster: "Asking",
    protocol: `Waiting for ${name}`,
    heading: `Asking ${name}`,
  };
}
