import { useQuery } from "@tanstack/react-query";

import { jobsApi } from "./jobs-api";

export function useJob(jobId: string) {
  return useQuery({
    queryKey: ["jobs", "detail", jobId],

    queryFn: () => jobsApi.getJob(jobId),

    enabled: Boolean(jobId),

    staleTime: 1_000,

    retry: false,

    refetchInterval: (query) => {
      if (query.state.status === "error") {
        return false;
      }

      const status = query.state.data?.status;

      if (
        status === "completed" ||
        status === "failed"
      ) {
        return false;
      }

      return 2_000;
    },
  });
}