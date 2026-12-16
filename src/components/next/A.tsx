import Link from "next/link";
import type { AnchorHTMLAttributes } from "react";

type Props = AnchorHTMLAttributes<HTMLAnchorElement>;

/** Anchor that routes same-origin paths through next/link (client navigation + prefetch). */
export default function A({ href, ...rest }: Props) {
  const internal =
    typeof href === "string" &&
    href.startsWith("/") &&
    !href.startsWith("//") &&
    !rest.target &&
    rest.download === undefined &&
    !/\.[a-z0-9]{2,5}($|[?#])/i.test(href.split("?")[0]);
  if (internal) return <Link href={href} {...rest} />;
  return <a href={href} {...rest} />;
}
