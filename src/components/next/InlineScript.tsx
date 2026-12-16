"use client";
import { useEffect } from "react";

/**
 * Runs a small inline script after the component mounts, on first load and after every
 * client-side navigation that renders it (React never executes <script> tags it inserts).
 * `vars` become named variables in the script (like define:vars).
 */
export default function InlineScript({ code, vars = {} }: { code: string; vars?: Record<string, unknown> }) {
  const serializedVars = JSON.stringify(vars);
  useEffect(() => {
    const values = JSON.parse(serializedVars) as Record<string, unknown>;
    // eslint-disable-next-line @typescript-eslint/no-implied-eval
    new Function(...Object.keys(values), code)(...Object.values(values));
  }, [code, serializedVars]);
  return null;
}
