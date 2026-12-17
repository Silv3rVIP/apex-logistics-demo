"use client";

import React, { Suspense } from "react";
import { CostToServePage } from "@/components/pages/CostToServePage";

export default function CostToServeRoute() {
  return (
    <Suspense fallback={null}>
      <CostToServePage />
    </Suspense>
  );
}
