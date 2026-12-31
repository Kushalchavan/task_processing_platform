import {
  Server,
  Database,
  Layers3,
  RefreshCw,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { HealthCard } from "@/features/health/health-card";

import {
  useLiveness,
  useReadiness,
} from "@/features/health/use-health";

export function SystemPage() {
  const liveness = useLiveness();
  const readiness = useReadiness();

  const isRefreshing =
    liveness.isFetching || readiness.isFetching;

  const allHealthy =
    !liveness.isError &&
    !readiness.isError &&
    liveness.data?.status === "alive" &&
    readiness.data?.status === "ready";

  function refreshHealth() {
    void liveness.refetch();
    void readiness.refetch();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight">
            System Health
          </h1>

          <p className="text-muted-foreground">
            Monitor service availability and dependencies.
          </p>
        </div>

        <Button
          variant="outline"
          onClick={refreshHealth}
          disabled={isRefreshing}
        >
          <RefreshCw
            className={`size-4 ${
              isRefreshing ? "animate-spin" : ""
            }`}
          />
          Refresh
        </Button>
      </div>

      <div className="rounded-lg border p-4">
        {liveness.isPending || readiness.isPending ? (
          <p className="text-muted-foreground">
            Checking system health...
          </p>
        ) : liveness.isError || readiness.isError ? (
          <p className="font-medium text-amber-500">
            Unable to verify complete system health.
          </p>
        ) : allHealthy ? (
          <p className="font-medium text-emerald-500">
            All monitored systems operational
          </p>
        ) : (
          <p className="font-medium text-red-500">
            System degraded — attention required
          </p>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <HealthCard
          title="FastAPI"
          description="Application liveness"
          icon={Server}
          status={
            liveness.isPending
              ? "loading"
              : liveness.isError
                ? "unknown"
                : liveness.data?.status === "alive"
                  ? "healthy"
                  : "unknown"
          }
        />

        <HealthCard
          title="PostgreSQL"
          description="Database connectivity"
          icon={Database}
          status={
            readiness.isPending
              ? "loading"
              : readiness.isError
                ? "unknown"
                : readiness.data?.postgres ?? "unknown"
          }
        />

        <HealthCard
          title="Redis"
          description="Queue infrastructure connectivity"
          icon={Layers3}
          status={
            readiness.isPending
              ? "loading"
              : readiness.isError
                ? "unknown"
                : readiness.data?.redis ?? "unknown"
          }
        />
      </div>

      <p className="text-xs text-muted-foreground">
        Health checks automatically refresh every 10 seconds
        while this page is active.
      </p>
    </div>
  );
}