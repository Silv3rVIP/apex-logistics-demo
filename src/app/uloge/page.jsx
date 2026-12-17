"use client";

import React, { Suspense } from "react";
import { PostavkePage } from "@/components/pages/PostavkePage";

export default function UlogeRoute() {
  return (
    <Suspense fallback={null}>
      <PostavkePage defaultTab="roles" />
    </Suspense>
  );
}
