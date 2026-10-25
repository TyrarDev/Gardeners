"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { CompanyInfo } from "@/types";

export function useAnnouncementsQuery() {
  return useQuery({
    queryKey: ["announcements"],
    queryFn: async (): Promise<string[]> => {
      const res = await api.get<string[]>("/api/system-settings/announcements");
      return Array.isArray(res.data) ? res.data : [];
    },
    staleTime: 1000 * 60 * 10,
  });
}

export function useCompanyInfoQuery() {
  return useQuery({
    queryKey: ["company-info"],
    queryFn: async (): Promise<CompanyInfo | null> => {
      const res = await api.get<CompanyInfo>("/api/system-settings/company-info");
      return res.status === 200 && res.data ? res.data : null;
    },
    staleTime: 1000 * 60 * 10,
  });
}
