"use client";

import React, { Suspense } from "react";
import { OtpremaRutePage } from "@/components/pages/OtpremaRutePage";

export default function OtpremaRuteRoute() {
  return (
    <Suspense fallback={null}>
      <OtpremaRutePage />
    </Suspense>
  );
}
