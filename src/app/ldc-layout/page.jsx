"use client";

import React, { Suspense } from "react";
import { LdcLayoutPage } from "@/components/pages/LdcLayoutPage";

export default function LdcLayoutRoute() {
  return (
    <Suspense fallback={null}>
      <LdcLayoutPage />
    </Suspense>
  );
}
