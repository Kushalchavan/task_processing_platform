import { useQuery } from "@tanstack/react-query";

import { healthApi } from "./health-api";

export function useLiveness() {
  return useQuery({
    queryKey: ["health", "live"],
    queryFn: healthApi.getLiveness,
    refetchInterval: 10_000,
    staleTime: 5_000,
    retry: false,
  });
}

export function useReadiness() {
  return useQuery({
    queryKey: ["health", "ready"],
    queryFn: healthApi.getReadiness,
    refetchInterval: 10_000,
    staleTime: 5_000,
    retry: false,
  });
}