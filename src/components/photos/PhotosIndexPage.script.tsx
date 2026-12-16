"use client";
import { useEffect } from "react";

export default function PhotosIndexPageScript() {
  useEffect(() => {
    void import("./PhotosIndexPage.script.client");
  }, []);
  return null;
}
