import time
import uuid

from locust import HttpUser, between, task


class NexusUser(HttpUser):
    wait_time = between(1, 2)

    @task
    def create_and_process_job(self):
        payload = {
            "task_type": "print_message",
            "payload": {"message": f"Load test job {uuid.uuid4()}"},
        }

        # 1. Submit the job
        with self.client.post(
            "/jobs",
            json=payload,
            name="POST /jobs",
            catch_response=True,
        ) as response:

            if response.status_code != 201:
                response.failure(f"Job submission failed: {response.status_code}")
                return

            try:
                job_id = response.json()["id"]
            except ValueError, KeyError:
                response.failure("Missing job ID in response")
                return

            response.success()

        # 2. Measure time until job completion
        start_time = time.perf_counter()
        timeout = 30

        while time.perf_counter() - start_time < timeout:

            with self.client.get(
                f"/jobs/{job_id}",
                name="GET /jobs/[job_id]",
                catch_response=True,
            ) as status_response:

                if status_response.status_code != 200:
                    status_response.failure("Failed to fetch job status")
                    return

                try:
                    status = status_response.json()["status"]
                except ValueError, KeyError:
                    status_response.failure("Invalid job status response")
                    return

                if status == "completed":
                    elapsed_ms = (time.perf_counter() - start_time) * 1000

                    # Record end-to-end completion latency separately.
                    self.environment.events.request.fire(
                        request_type="JOB",
                        name="End-to-end completion",
                        response_time=elapsed_ms,
                        response_length=0,
                        exception=None,
                        context={},
                    )
                    status_response.success()
                    return

                if status == "failed":
                    status_response.failure("Job processing failed")
                    return

            time.sleep(0.5)

        self.environment.events.request.fire(
            request_type="JOB",
            name="End-to-end completion",
            response_time=timeout * 1000,
            response_length=0,
            exception=Exception("Job completion timed out"),
            context={},
        )
