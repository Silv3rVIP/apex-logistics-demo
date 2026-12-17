"use client";

import React, { Suspense } from "react";
import { DailyPulsePage } from "@/components/pages/prodaja-pulse/DailyPulsePage";

export default function DailyPulseRoute() {
  return (
    <Suspense fallback={null}>
      <DailyPulsePage />
    </Suspense>
  );
}
