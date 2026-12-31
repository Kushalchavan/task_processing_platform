import { useState } from "react";

import {
  ChevronLeft,
  ChevronRight,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { useJobs } from "@/features/jobs/use-jobs";
import { JobsTable } from "@/features/jobs/jobs-table";
import { CreateJobDialog } from "@/features/jobs/create-job-dialog";

const PAGE_SIZE = 20;

export function JobsPage() {
  const [page, setPage] = useState(0);

  const offset = page * PAGE_SIZE;

  const jobsQuery = useJobs(PAGE_SIZE, offset);

  const data = jobsQuery.data;

  const totalPages = Math.max(
    1,
    Math.ceil((data?.total ?? 0) / PAGE_SIZE),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">
            Jobs
          </h1>

          <p className="text-muted-foreground">
            Create, monitor and inspect background jobs.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            disabled={jobsQuery.isFetching}
            onClick={() => void jobsQuery.refetch()}
          >
            <RefreshCw
              className={`size-4 ${
                jobsQuery.isFetching ? "animate-spin" : ""
              }`}
            />
            Refresh
          </Button>

          <CreateJobDialog />
        </div>
      </div>

      <Card className="max-w-xs">
        <CardHeader>
          <CardTitle className="text-sm text-muted-foreground">
            Total Jobs
          </CardTitle>
        </CardHeader>

        <CardContent>
          {data ? (
            <p className="text-3xl font-bold">
              {data.total.toLocaleString()}
            </p>
          ) : (
            <span className="text-muted-foreground">
              —
            </span>
          )}
        </CardContent>
      </Card>

      {jobsQuery.isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }, (_, index) => (
            <Skeleton
              key={index}
              className="h-12 w-full"
            />
          ))}
        </div>
      ) : jobsQuery.isError ? (
        <div className="space-y-3 rounded-lg border p-6">
          <p className="font-medium text-red-500">
            Unable to load jobs.
          </p>

          <p className="text-sm text-muted-foreground">
            Please verify that the backend is available.
          </p>

          <Button
            variant="outline"
            onClick={() => void jobsQuery.refetch()}
          >
            Try Again
          </Button>
        </div>
      ) : data ? (
        <>
          <div
            className={
              jobsQuery.isPlaceholderData
                ? "opacity-60"
                : ""
            }
          >
            <JobsTable jobs={data.items} />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-muted-foreground">
              {jobsQuery.isPlaceholderData
                ? "Loading page..."
                : `Page ${page + 1} of ${totalPages}`}
            </p>

            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                disabled={
                  page === 0 ||
                  jobsQuery.isPlaceholderData
                }
                onClick={() =>
                  setPage((current) =>
                    Math.max(0, current - 1),
                  )
                }
              >
                <ChevronLeft className="size-4" />
                Previous
              </Button>

              <Button
                variant="outline"
                size="sm"
                disabled={
                  !data.has_more ||
                  jobsQuery.isPlaceholderData
                }
                onClick={() =>
                  setPage((current) => current + 1)
                }
              >
                Next
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
}