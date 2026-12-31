import { apiClient } from "@/lib/api-client";

import type {
  Job,
  CreateJobRequest,
  PaginatedJobResponse,
  JobQueryParams,
} from "@/types/job";

export const jobsApi = {
  async getJobs(
    params: JobQueryParams = {},
  ): Promise<PaginatedJobResponse> {
    const { data } =
      await apiClient.get<PaginatedJobResponse>("/jobs", {
        params,
      });

    return data;
  },

  async getJob(jobId: string): Promise<Job> {
    const { data } = await apiClient.get<Job>(
      `/jobs/${encodeURIComponent(jobId)}`,
    );

    return data;
  },

  async createJob(payload: CreateJobRequest): Promise<Job> {
    const { data } = await apiClient.post<Job>(
      "/jobs",
      payload,
    );

    return data;
  },
};