import type { LucideIcon } from "lucide-react";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  icon: LucideIcon;
  loading?: boolean;
  valueClassName?: string;
}

export function StatCard({
  title,
  value,
  description,
  icon: Icon,
  loading = false,
  valueClassName,
}: StatCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">
            {title}
          </CardTitle>

          <Icon className="size-5 text-muted-foreground" />
        </div>
      </CardHeader>

      <CardContent className="space-y-2">
        {loading ? (
          <Skeleton className="h-8 w-28" />
        ) : (
          <p
            className={cn(
              "text-2xl font-bold tracking-tight",
              valueClassName,
            )}
          >
            {value}
          </p>
        )}

        <p className="text-xs text-muted-foreground">
          {description}
        </p>
      </CardContent>
    </Card>
  );
}