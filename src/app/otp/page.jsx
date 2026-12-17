"use client";

import React, { Suspense } from "react";
import { OtpPage } from "@/components/pages/OtpPage";

export default function OtpRoute() {
  return (
    <Suspense fallback={null}>
      <OtpPage />
    </Suspense>
  );
}
