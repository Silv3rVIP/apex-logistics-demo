"use client";

import React, { Suspense } from "react";
import { MapaPage } from "@/components/pages/MapaPage";

export default function MapaRoute() {
  return (
    <Suspense fallback={null}>
      <MapaPage />
    </Suspense>
  );
}
