"use client";

import React, { Suspense } from "react";
import { PostavkePage } from "@/components/pages/PostavkePage";

export default function PostavkeRoute() {
  return (
    <Suspense fallback={null}>
      <PostavkePage />
    </Suspense>
  );
}
