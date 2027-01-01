import {
  Activity,
  Database,
  Layers3,
  ListTodo,
  ArrowRight,
} from "lucide-react";

import { Link } from "react-router-dom";

import { StatCard } from "@/components/shared/stat-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";

import { useJobs } from "@/features/jobs/use-jobs";
import { JobsTable } from "@/features/jobs/jobs-table";

import {
  useLiveness,
  useReadiness,
} from "@/features/health/use-health";

export function DashboardPage() {
  const jobsQuery = useJobs(5, 0);
  const liveness = useLiveness();
  const readiness = useReadiness();

  const healthLoading =
    liveness.isPending || readiness.isPending;

  const systemStatus =
    liveness.isError || readiness.isError
      ? "Unknown"
      : liveness.data?.status === "alive" &&
          readiness.data?.status === "ready"
        ? "Operational"
        : "Degraded";

  const postgresStatus = readiness.isError
    ? "Unknown"
    : readiness.data?.postgres ?? "Unknown";

  const redisStatus = readiness.isError
    ? "Unknown"
    : readiness.data?.redis ?? "Unknown";

  function healthColor(status: string) {
    switch (status) {
      case "Operational":
      case "healthy":
        return "text-emerald-500";

      case "Degraded":
      case "unhealthy":
        return "text-red-500";

      default:
        return "text-muted-foreground";
    }
  }

  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">
          Overview
        </h1>

        <p className="text-muted-foreground">
          Monitor your task processing infrastructure.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Jobs"
          value={
            jobsQuery.isError
              ? "Unavailable"
              : jobsQuery.data?.total.toLocaleString() ?? "—"
          }
          description="Persisted job records"
          icon={ListTodo}
          loading={jobsQuery.isPending}
        />

        <StatCard
          title="System Status"
          value={systemStatus}
          description="API and dependencies"
          icon={Activity}
          loading={healthLoading}
          valueClassName={healthColor(systemStatus)}
        />

        <StatCard
          title="PostgreSQL"
          value={postgresStatus}
          description="Persistent storage"
          icon={Database}
          loading={readiness.isPending}
          valueClassName={`capitalize ${healthColor(postgresStatus)}`}
        />

        <StatCard
          title="Redis"
          value={redisStatus}
          description="Queue infrastructure"
          icon={Layers3}
          loading={readiness.isPending}
          valueClassName={`capitalize ${healthColor(redisStatus)}`}
        />
      </div>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold">
              Recent Jobs
            </h2>

            <p className="text-sm text-muted-foreground">
              Latest submitted background jobs.
            </p>
          </div>

          <Link
            to="/jobs"
            className="inline-flex items-center gap-2 text-sm font-medium hover:underline"
          >
            View all jobs
            <ArrowRight className="size-4" />
          </Link>
        </div>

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
            <p className="text-sm text-red-500">
              Unable to load recent jobs.
            </p>

            <Button
              variant="outline"
              onClick={() => void jobsQuery.refetch()}
            >
              Try Again
            </Button>
          </div>
        ) : (
          <JobsTable jobs={jobsQuery.data?.items ?? []} />
        )}
      </section>
    </div>
  );
}