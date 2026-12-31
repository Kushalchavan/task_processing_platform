import {
  keepPreviousData,
  useQuery,
} from "@tanstack/react-query";

import { jobsApi } from "./jobs-api";

export function useJobs(limit: number, offset: number) {
  return useQuery({
    queryKey: ["jobs", { limit, offset }],

    queryFn: () =>
      jobsApi.getJobs({
        limit,
        offset,
      }),

    placeholderData: keepPreviousData,

    staleTime: 5_000,

    refetchInterval: 10_000,
  });
}