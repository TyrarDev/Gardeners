"use client";

import { useQuery } from "@tanstack/react-query";
import api from "@/lib/api";
import { UserProfile } from "@/types";

export function useCurrentUserQuery() {
  return useQuery({
    queryKey: ["current-user"],
    queryFn: async (): Promise<UserProfile | null> => {
      const res = await api.get<{ success: boolean; user: UserProfile }>("/api/auth/me");
      if (res.status === 200 && res.data?.success && res.data.user) {
        return res.data.user;
      }
      return null;
    },
    staleTime: 1000 * 60 * 5,
    retry: false,
  });
}
