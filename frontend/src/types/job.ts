export type JobStatus =
  | "pending"
  | "processing"
  | "completed"
  | "failed";

export interface Job {
  id: string;
  task_type: string;
  payload: Record<string, unknown>;
  status: JobStatus;
  attempts: number;
  created_at: string;
}

export interface CreateJobRequest {
  task_type: "print_message";
  payload: {
    message: string;
  };
}

export interface PaginatedJobResponse {
  items: Job[];
  total: number;
  limit: number;
  offset: number;
  has_more: boolean;
}

export interface JobQueryParams {
  limit?: number;
  offset?: number;
}