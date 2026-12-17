"use client";

import React, { Suspense } from "react";
import { PametnoNarucivanjePage } from "@/components/pages/PametnoNarucivanjePage";

export default function PametnoNarucivanjeRoute() {
  return (
    <Suspense fallback={null}>
      <PametnoNarucivanjePage />
    </Suspense>
  );
}
