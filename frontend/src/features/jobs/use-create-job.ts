import {
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { jobsApi } from "./jobs-api";

export function useCreateJob() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: jobsApi.createJob,

    retry: false,

    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: ["jobs"],
      });
    },
  });
}