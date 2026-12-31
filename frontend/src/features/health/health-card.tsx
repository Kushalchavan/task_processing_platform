import {
  CircleCheck,
  CircleX,
  CircleHelp,
  type LucideIcon,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Skeleton } from "@/components/ui/skeleton";

type HealthStatus =
  | "healthy"
  | "unhealthy"
  | "unknown"
  | "loading";

interface HealthCardProps {
  title: string;
  description: string;
  icon: LucideIcon;
  status: HealthStatus;
}

export function HealthCard({
  title,
  description,
  icon: Icon,
  status,
}: HealthCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium">
            {title}
          </CardTitle>

          <Icon className="size-5 text-muted-foreground" />
        </div>
      </CardHeader>

      <CardContent className="space-y-2">
        {status === "loading" ? (
          <Skeleton className="h-7 w-28" />
        ) : status === "healthy" ? (
          <div className="flex items-center gap-2 text-emerald-500">
            <CircleCheck className="size-5" />
            <span className="text-lg font-semibold">
              Healthy
            </span>
          </div>
        ) : status === "unhealthy" ? (
          <div className="flex items-center gap-2 text-red-500">
            <CircleX className="size-5" />
            <span className="text-lg font-semibold">
              Unhealthy
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 text-muted-foreground">
            <CircleHelp className="size-5" />
            <span className="text-lg font-semibold">
              Unknown
            </span>
          </div>
        )}

        <p className="text-sm text-muted-foreground">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}