"use client";

import React, { Suspense } from "react";
import { DeklarisanjePage } from "@/components/pages/DeklarisanjePage";

export default function DeklarisanjeRoute() {
  return (
    <Suspense fallback={null}>
      <DeklarisanjePage />
    </Suspense>
  );
}
