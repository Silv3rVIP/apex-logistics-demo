"use client";

import React, { Suspense } from "react";
import { CdArtikliPage } from "@/components/pages/CdArtikliPage";

// Updated with default date range
export default function CdArtikliRoute() {
  return (
    <Suspense fallback={null}>
      <CdArtikliPage />
    </Suspense>
  );
}
