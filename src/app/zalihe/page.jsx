"use client";

import React, { Suspense } from "react";
import { ZaliheHealthPage } from "@/components/pages/ZaliheHealthPage";

export default function ZaliheRoute() {
  return (
    <Suspense fallback={null}>
      <ZaliheHealthPage />
    </Suspense>
  );
}
