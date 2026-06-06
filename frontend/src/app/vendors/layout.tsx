"use client";

import DashboardLayout from "@/app/dashboard/layout";
import { ReactNode } from "react";

export default function VendorsLayout({ children }: { children: ReactNode }) {
  return (
    <DashboardLayout>
      {children}
    </DashboardLayout>
  );
}
