"use client";
import { useEffect } from "react";

export default function GrowthIndexPageScript() {
  useEffect(() => {
    void import("./GrowthIndexPage.script.client");
  }, []);
  return null;
}
