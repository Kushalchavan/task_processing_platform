import { useState, type FormEvent } from "react";
import { Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { useCreateJob } from "./use-create-job";

export function CreateJobDialog() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const createJob = useCreateJob();

  function handleOpenChange(nextOpen: boolean) {
    if (createJob.isPending) return;

    setOpen(nextOpen);

    if (!nextOpen) {
      setMessage("");
      setError("");
      createJob.reset();
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (createJob.isPending) return;

    const trimmedMessage = message.trim();

    if (!trimmedMessage) {
      setError("Message is required.");
      return;
    }

    if (trimmedMessage.length > 5000) {
      setError("Message cannot exceed 5,000 characters.");
      return;
    }

    setError("");

    createJob.mutate(
      {
        task_type: "print_message",
        payload: {
          message: trimmedMessage,
        },
      },
      {
        onSuccess: (job) => {
          toast.success("Job created successfully", {
            description: `Job ID: ${job.id}`,
          });

          setMessage("");
          setError("");
          setOpen(false);
        },

        onError: () => {
          setError(
            "Job creation could not be confirmed. Check the jobs list before retrying.",
          );

          toast.error("Unable to confirm job creation");
        },
      },
    );
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger render={<Button />}>
        <Plus className="size-4" />
        Create Job
      </DialogTrigger>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Create Job</DialogTitle>

          <DialogDescription>
            Submit a new background job to the Nexus
            processing engine.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="task-type">Task Type</Label>

            <Input
              id="task-type"
              value="print_message"
              readOnly
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="job-message">Message</Label>

            <Textarea
              id="job-message"
              placeholder="Enter your message..."
              value={message}
              maxLength={5000}
              disabled={createJob.isPending}
              onChange={(event) => {
                setMessage(event.target.value);
                setError("");
              }}
              className="min-h-32 resize-y"
            />

            <p className="text-xs text-muted-foreground">
              {message.length.toLocaleString()} / 5,000 characters
            </p>
          </div>

          {error && (
            <p role="alert" className="text-sm text-red-500">
              {error}
            </p>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={createJob.isPending}
              onClick={() => handleOpenChange(false)}
            >
              Cancel
            </Button>

            <Button
              type="submit"
              disabled={
                createJob.isPending || !message.trim()
              }
            >
              {createJob.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Creating...
                </>
              ) : (
                <>
                  <Plus className="size-4" />
                  Create Job
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}