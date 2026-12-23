import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

function Outline({ size = 16, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    />
  );
}

export function Sidebar(props: IconProps) {
  return (
    <Outline {...props}>
      <rect x="3" y="3" width="18" height="18" rx="2" />
      <path d="M9 3v18" />
    </Outline>
  );
}

export function InfoCircle(props: IconProps) {
  return (
    <Outline {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 16v-4" />
      <path d="M12 8h.01" />
    </Outline>
  );
}

export function Search(props: IconProps) {
  return (
    <Outline strokeWidth={2} {...props}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </Outline>
  );
}

export function Folder(props: IconProps) {
  return (
    <Outline {...props}>
      <path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z" />
    </Outline>
  );
}

export function Filter(props: IconProps) {
  return (
    <Outline strokeWidth={2} {...props}>
      <path d="M4 7h16M7 12h10M10 17h4" />
    </Outline>
  );
}

export function ChevronDown(props: IconProps) {
  return (
    <Outline strokeWidth={2} {...props}>
      <path d="m6 9 6 6 6-6" />
    </Outline>
  );
}
