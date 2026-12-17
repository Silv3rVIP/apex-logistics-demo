"use client";

import React, { Suspense } from "react";
import { SimulatorPage } from "@/components/pages/SimulatorPage";

export default function SimulatorRoute() {
  return (
    <Suspense fallback={null}>
      <SimulatorPage />
    </Suspense>
  );
}
