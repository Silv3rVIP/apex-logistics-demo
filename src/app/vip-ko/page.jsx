"use client";

import React, { Suspense } from "react";
import { VipKoPage } from "@/components/pages/VipKoPage";

export default function VipKoRoute() {
  return (
    <Suspense fallback={null}>
      <VipKoPage />
    </Suspense>
  );
}
