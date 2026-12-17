"use client";

import React from "react";

// Portfolio Demo Mode: Direktno prikazuje punu aplikaciju bez login barijere
export function AuthGuard({ children }) {
  return <>{children}</>;
}
