"use client";

import React, { Suspense } from "react";
import { VipKontrola402Page } from "@/components/pages/VipKontrola402Page";

export default function VipKontrola402Route() {
  return (
    <Suspense fallback={null}>
      <VipKontrola402Page />
    </Suspense>
  );
}
