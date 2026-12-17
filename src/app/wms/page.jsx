"use client";

import React, { Suspense } from "react";
import { WmsPage } from "@/components/pages/wms/WmsPage";

export default function WmsRoute() {
  return (
    <Suspense fallback={null}>
      <WmsPage />
    </Suspense>
  );
}
