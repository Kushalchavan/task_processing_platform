import os
import time
import uuid

from dotenv import load_dotenv
from locust import HttpUser, between, task

load_dotenv()


def get_api_key() -> str:
    api_key = os.getenv("NEXUS_API_KEY")

    if not api_key:
        raise RuntimeError("NEXUS_API_KEY is not configured")

    return api_key


API_KEY = get_api_key()


class NexusUser(HttpUser):
    wait_time = between(1, 2)

    def on_start(self):
        self.client.headers["X-API-Key"] = API_KEY
    

    def record_job_completion(self, start_time, error=None):
        self.environment.events.request.fire(
            request_type="JOB",
            name="End-to-end completion",
            response_time=(time.perf_counter() - start_time) * 1000,
            response_length=0,
            exception=Exception(error) if error else None,
            context={},
        )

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
                    error = "Failed to fetch job status"
                    status_response.failure(error)
                    self.record_job_completion(start_time, error)
                    return

                try:
                    status = status_response.json()["status"]
                except ValueError, KeyError:
                    error = "Invalid job status response"
                    status_response.failure(error)
                    self.record_job_completion(start_time, error)
                    return

                if status == "completed":
                    self.record_job_completion(start_time)
                    status_response.success()
                    return

                if status == "failed":
                    error = "Job processing failed"
                    status_response.failure(error)
                    self.record_job_completion(start_time, error)
                    return

                status_response.success()

            time.sleep(0.5)

        self.record_job_completion(
            start_time,
            "Job completion timed out",
        )
