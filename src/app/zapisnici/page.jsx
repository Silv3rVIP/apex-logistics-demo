"use client";

import React, { Suspense } from "react";
import { ZapisniciPage } from "@/components/pages/ZapisniciPage";

export default function ZapisniciRoute() {
  return (
    <Suspense fallback={null}>
      <ZapisniciPage />
    </Suspense>
  );
}
