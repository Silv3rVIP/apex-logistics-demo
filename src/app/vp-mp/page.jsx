"use client";

import React, { Suspense } from "react";
import { VpMpPage } from "@/components/pages/VpMpPage";

export default function VpMpRoute() {
  return (
    <Suspense fallback={null}>
      <VpMpPage />
    </Suspense>
  );
}
