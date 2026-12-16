"use client";
import { useEffect } from "react";

export default function BeforeAfterPerformanceScript() {
  useEffect(() => {
    void import("./BeforeAfterPerformance.script.client");
  }, []);
  return null;
}
