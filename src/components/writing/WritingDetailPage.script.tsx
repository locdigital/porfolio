"use client";
import { useEffect } from "react";

export default function WritingDetailPageScript() {
  useEffect(() => {
    void import("./WritingDetailPage.script.client");
  }, []);
  return null;
}
