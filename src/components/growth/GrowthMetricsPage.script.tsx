"use client";
import { useEffect } from "react";

export default function GrowthMetricsPageScript() {
  useEffect(() => {
    void import("./GrowthMetricsPage.script.client");
  }, []);
  return null;
}
