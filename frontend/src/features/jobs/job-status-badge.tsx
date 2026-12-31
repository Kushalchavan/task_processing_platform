import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

import type { JobStatus } from "@/types/job";

const statusStyles: Record<JobStatus, string> = {
  pending:
    "border-amber-500/20 bg-amber-500/10 text-amber-500",

  processing:
    "border-blue-500/20 bg-blue-500/10 text-blue-500",

  completed:
    "border-emerald-500/20 bg-emerald-500/10 text-emerald-500",

  failed:
    "border-red-500/20 bg-red-500/10 text-red-500",
};

interface JobStatusBadgeProps {
  status: JobStatus;
}

export function JobStatusBadge({
  status,
}: JobStatusBadgeProps) {
  return (
    <Badge
      variant="outline"
      className={cn("capitalize", statusStyles[status])}
    >
      {status}
    </Badge>
  );
}