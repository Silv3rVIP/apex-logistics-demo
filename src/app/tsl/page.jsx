"use client";

import React, { Suspense } from "react";
import { TslPage } from "@/components/pages/TslPage";
import { Loader2 } from "lucide-react";

export default function TslRoute() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[400px]">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
        </div>
      }
    >
      <TslPage />
    </Suspense>
  );
}
