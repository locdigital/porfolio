import type { CSSProperties } from "react";
import { clsx, type ClassValue } from "clsx";

/** class:list-style class names: strings, arrays, objects and Sets. */
export function classList(...values: unknown[]): string {
  const normalize = (value: unknown): ClassValue =>
    value instanceof Set ? Array.from(value).map(normalize) : Array.isArray(value) ? value.map(normalize) : (value as ClassValue);
  return clsx(values.map(normalize));
}

const camel = (name: string) => name.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

/** Accepts the inline style forms the templates use: a CSS string or a (kebab-case) object. */
export function styleAttr(value: unknown): CSSProperties | undefined {
  if (value == null || value === false || value === "") return undefined;
  const out: Record<string, string | number> = {};
  if (typeof value === "string") {
    for (const decl of value.split(";")) {
      const i = decl.indexOf(":");
      if (i < 0) continue;
      const prop = decl.slice(0, i).trim();
      if (!prop) continue;
      out[prop.startsWith("--") ? prop : camel(prop)] = decl.slice(i + 1).trim();
    }
    return out as CSSProperties;
  }
  if (typeof value === "object") {
    for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
      if (v == null || v === false) continue;
      out[key.startsWith("--") ? key : camel(key)] = v as string | number;
    }
    return out as CSSProperties;
  }
  return undefined;
}
