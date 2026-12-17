"use client";

import React, { Suspense } from "react";
import { DeadStockPage } from "@/components/pages/DeadStockPage";

export default function DeadStockRoute() {
  return (
    <Suspense fallback={null}>
      <DeadStockPage />
    </Suspense>
  );
}
