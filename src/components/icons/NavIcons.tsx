import Heroicon from "./Heroicon";

interface Props {
  size?: number | string;
  className?: string;
  /** Accepted so these can stand in for lucide icons; the art is solid. */
  strokeWidth?: number | string;
}

export function AboutIcon({ size, className }: Props) {
  return <Heroicon name="person-circle" size={size} className={className} />;
}

export function WritingIcon({ size, className }: Props) {
  return <Heroicon name="article" size={size} className={className} />;
}

export function ServicesIcon({ size, className }: Props) {
  return <Heroicon name="globe-shield" size={size} className={className} />;
}
