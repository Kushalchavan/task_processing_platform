import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Link } from "react-router-dom";
import { JobStatusBadge } from "./job-status-badge";

import type { Job } from "@/types/job";

interface JobsTableProps {
  jobs: Job[];
}

export function JobsTable({ jobs }: JobsTableProps) {
  return (
    <div className="overflow-hidden rounded-lg border">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Job ID</TableHead>
            <TableHead>Task Type</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Attempts</TableHead>
            <TableHead>Created At</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {jobs.length === 0 ? (
            <TableRow>
              <TableCell
                colSpan={5}
                className="h-24 text-center text-muted-foreground"
              >
                No jobs found.
              </TableCell>
            </TableRow>
          ) : (
            jobs.map((job) => (
              <TableRow key={job.id}>
                <TableCell
                  className="font-mono text-xs"
                  title={job.id}
                >
                  <Link to={`/jobs/${encodeURIComponent(job.id)}`} className="font-medium text-primary hover:underline">
                    {job.id.slice(0, 8)}...
                  </Link>
                </TableCell>

                <TableCell>{job.task_type}</TableCell>

                <TableCell>
                  <JobStatusBadge status={job.status} />
                </TableCell>

                <TableCell>{job.attempts}</TableCell>

                <TableCell className="text-muted-foreground">
                  {new Date(job.created_at).toLocaleString()}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}