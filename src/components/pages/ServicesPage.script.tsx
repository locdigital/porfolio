"use client";
import { useEffect } from "react";

export default function ServicesPageScript() {
  useEffect(() => {
    void import("./ServicesPage.script.client");
  }, []);
  return null;
}
