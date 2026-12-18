import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

/** Line icons in the manner of SF Symbols: 20 × 20, 1.6 stroke, round caps and joins. */
function Icon({ size = 20, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.6}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {children}
    </svg>
  );
}

/** The CarePilot glyph: a clipboard with a check. */
export function AppIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M7.5 4H6.2A2.2 2.2 0 0 0 4 6.2v9.6A2.2 2.2 0 0 0 6.2 18h7.6a2.2 2.2 0 0 0 2.2-2.2V6.2A2.2 2.2 0 0 0 13.8 4h-1.3" />
      <rect x="7.5" y="2.5" width="5" height="3" rx="1" />
      <path d="m7.3 11.4 2 2 3.6-4.1" />
    </Icon>
  );
}

/** Station: a bell. */
export function StationIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M10 4.4V3" />
      <path d="M5.6 14.4V8.8a4.4 4.4 0 0 1 8.8 0v5.6" />
      <path d="M4 14.4h12" />
      <path d="M8.4 16.8c.3.7.9 1.1 1.6 1.1s1.3-.4 1.6-1.1" />
    </Icon>
  );
}

/** Today: a checklist. */
export function TodayIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m3.4 5.2 1.3 1.3 2.4-2.8" />
      <path d="m3.4 10.2 1.3 1.3 2.4-2.8" />
      <path d="m3.4 15.2 1.3 1.3 2.4-2.8" />
      <path d="M10 5h6.6M10 10h6.6M10 15h6.6" />
    </Icon>
  );
}

/** Floor plan: a rectangle split into rooms. */
export function FloorIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="3" y="3.5" width="14" height="13" rx="2" />
      <path d="M9.5 3.5V8" />
      <path d="M3 10.5h4M11.5 10.5H17" />
      <path d="M12.5 13v3.5" />
    </Icon>
  );
}

/** Residents: two people. */
export function ResidentsIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <circle cx="7.5" cy="7.2" r="2.8" />
      <path d="M2.6 16.5c.4-2.6 2.4-4.2 4.9-4.2s4.5 1.6 4.9 4.2" />
      <circle cx="13.4" cy="6.6" r="2.3" />
      <path d="M14.2 11.6c1.8.3 3 1.7 3.3 3.7" />
    </Icon>
  );
}

/** The assistant, and every Ask button: a speech bubble. */
export function BubbleIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M10 3.5c-3.9 0-7 2.6-7 5.9 0 1.9 1 3.6 2.6 4.6l-.5 2.8 3.1-1.7c.6.1 1.2.2 1.8.2 3.9 0 7-2.6 7-5.9s-3.1-5.9-7-5.9Z" />
    </Icon>
  );
}

export function SendIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M10 16V4.5M5 9.2l5-5 5 5" />
    </Icon>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M5 5l10 10M15 5 5 15" />
    </Icon>
  );
}

/** stop.fill: a filled rounded square, for stopping an answer mid-stream. */
export function StopIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <rect x="6" y="6" width="8" height="8" rx="1.5" fill="currentColor" stroke="none" />
    </Icon>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4.5 10.5 8.2 14l7.3-8" />
    </Icon>
  );
}

export function ResetIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M4 10a6 6 0 1 0 1.8-4.3" />
      <path d="M4 3.5v3.2h3.2" />
    </Icon>
  );
}

export function ChevronRightIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="m8 4.5 5.5 5.5L8 15.5" />
    </Icon>
  );
}
