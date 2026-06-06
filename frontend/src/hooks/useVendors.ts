// src/hooks/useVendors.ts
// Shared hook — single source of truth for the vendor list across all modules.
// Both the Vendor Directory and the Quotation form consume this exact cache key.
import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";

export interface Vendor {
  id: string;
  vendorName: string;
  category: string;
  gstNumber: string;
  status: "APPROVED" | "PENDING" | "INACTIVE";
  rating?: number;
  createdAt?: string;
}

async function fetchVendors(): Promise<Vendor[]> {
  console.log("[useVendors] GET /vendors");
  const { data } = await api.get<Vendor[]>("/vendors");
  console.log("[useVendors] response:", data);
  return data;
}

export function useVendors() {
  return useQuery<Vendor[], Error>({
    queryKey: ["vendors"],       // ← identical key used by vendors/page.tsx
    queryFn: fetchVendors,
    staleTime: 1000 * 60 * 5,   // 5 min — no redundant re-fetches when navigating
    retry: 2,
  });
}
