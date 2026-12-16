"use client";
import { useEffect } from "react";

export default function FormulaCalculatorScript() {
  useEffect(() => {
    void import("./FormulaCalculator.script.client");
  }, []);
  return null;
}
