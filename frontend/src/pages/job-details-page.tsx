import {
  ArrowLeft,
  RefreshCw,
  Copy,
} from "lucide-react";

import { Link, useParams } from "react-router-dom";
import { toast } from "sonner";
import axios from "axios";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { useJob } from "@/features/jobs/use-job";
import { JobStatusBadge } from "@/features/jobs/job-status-badge";

export function JobDetailsPage() {
  const { jobId = "" } = useParams();

  const jobQuery = useJob(jobId);
  const job = jobQuery.data;

  const isNotFound =
    axios.isAxiosError(jobQuery.error) &&
    jobQuery.error.response?.status === 404;

  const isTerminal =
    job?.status === "completed" ||
    job?.status === "failed";

  async function copyJobId() {
    if (!job) return;

    try {
      await navigator.clipboard.writeText(job.id);
      toast.success("Job ID copied");
    } catch {
      toast.error("Unable to copy Job ID");
    }
  }

  return (
    <div className="space-y-6">
      <Link
        to="/jobs"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="size-4" />
        Back to Jobs
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">
            Job Details
          </h1>

          <p className="text-muted-foreground">
            Inspect job execution and payload.
          </p>
        </div>

        <Button
          variant="outline"
          disabled={jobQuery.isFetching}
          onClick={() => void jobQuery.refetch()}
        >
          <RefreshCw
            className={`size-4 ${
              jobQuery.isFetching ? "animate-spin" : ""
            }`}
          />
          Refresh
        </Button>
      </div>

      {jobQuery.isPending ? (
        <div className="space-y-4">
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      ) : jobQuery.isError ? (
        <Card>
          <CardContent className="space-y-4 py-6">
            <p className="font-medium text-red-500">
              {isNotFound
                ? "Job not found."
                : "Unable to load job details."}
            </p>

            {!isNotFound && (
              <Button
                variant="outline"
                onClick={() => void jobQuery.refetch()}
              >
                Try Again
              </Button>
            )}
          </CardContent>
        </Card>
      ) : job ? (
        <>
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between gap-4">
                <CardTitle>Job Information</CardTitle>
                <JobStatusBadge status={job.status} />
              </div>
            </CardHeader>

            <CardContent className="space-y-5">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Job ID
                </p>

                <div className="flex items-center gap-2">
                  <code className="break-all text-sm">
                    {job.id}
                  </code>

                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Copy job ID"
                    onClick={() => void copyJobId()}
                  >
                    <Copy className="size-4" />
                  </Button>
                </div>
              </div>

              <div className="grid gap-6 md:grid-cols-3">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">
                    Task Type
                  </p>

                  <p className="font-medium">
                    {job.task_type}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">
                    Execution Attempts
                  </p>

                  <p className="text-2xl font-bold">
                    {job.attempts}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">
                    Created At
                  </p>

                  <p className="font-medium">
                    {new Date(
                      job.created_at,
                    ).toLocaleString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Job Payload</CardTitle>
            </CardHeader>

            <CardContent>
              <pre className="overflow-x-auto whitespace-pre-wrap break-all rounded-lg bg-muted p-4 text-sm">
                {JSON.stringify(job.payload, null, 2)}
              </pre>
            </CardContent>
          </Card>

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            {isTerminal ? (
              <span className="size-2 rounded-full bg-muted-foreground" />
            ) : (
              <span className="size-2 animate-pulse rounded-full bg-emerald-500" />
            )}

            {isTerminal
              ? "Terminal status reached — automatic polling stopped."
              : "Monitoring job status every 2 seconds."}
          </div>
        </>
      ) : null}
    </div>
  );
}