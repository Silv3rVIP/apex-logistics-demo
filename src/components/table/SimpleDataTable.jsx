"use client";

import React from "react";
import { DataTable } from "./DataTable";

/**
 * Backward-compatibility wrapper za SimpleDataTable.
 * Preusmjerava na novu unificiranu DataTable komponentu.
 */
export function SimpleDataTable(props) {
  return <DataTable {...props} />;
}

export { DataTable };
export default SimpleDataTable;
