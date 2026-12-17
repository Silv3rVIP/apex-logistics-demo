"use client";

import React, { Suspense } from "react";
import { CdisPage } from "@/components/pages/CdisPage";

export default function CdisRoute() {
  return (
    <Suspense fallback={null}>
      <CdisPage />
    </Suspense>
  );
}
