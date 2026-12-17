"use client";

import React, { Suspense } from "react";
import { AdministracijaPage } from "@/components/pages/AdministracijaPage";

export default function AdministracijaRoute() {
  return (
    <Suspense fallback={null}>
      <AdministracijaPage />
    </Suspense>
  );
}
