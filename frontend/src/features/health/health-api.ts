import { apiClient } from "@/lib/api-client";

import type {
  LivenessResponse,
  ReadinessResponse,
} from "@/types/health";

export const healthApi = {
  async getLiveness(): Promise<LivenessResponse> {
    const { data } =
      await apiClient.get<LivenessResponse>("/health/live");

    return data;
  },

  async getReadiness(): Promise<ReadinessResponse> {
    const { data } =
      await apiClient.get<ReadinessResponse>(
        "/health/ready",
        {
          validateStatus: (status) =>
            status === 200 || status === 503,
        },
      );

    return data;
  },
};