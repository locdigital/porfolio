"use client";
import { useEffect } from "react";

export default function PhotoDetailPageScript() {
  useEffect(() => {
    void import("./PhotoDetailPage.script.client");
  }, []);
  return null;
}
