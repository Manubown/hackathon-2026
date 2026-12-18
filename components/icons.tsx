import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Icon({ size = 20, children, ...rest }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.75}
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

/** The CarePilot mark: an open booklet with a label on its right page. */
export function BookletIcon(props: IconProps) {
  return (
    <Icon {...props}>
      <path d="M10 5.2C8.4 4 6.1 3.6 3 3.8v11.4c3.1-.2 5.4.2 7 1.4 1.6-1.2 3.9-1.6 7-1.4V3.8c-3.1-.2-5.4.2-7 1.4Z" />
      <path d="M10 5.2v11.4" />
      <path d="M12.6 8.2h2.6M12.6 10.8h1.6" />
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
