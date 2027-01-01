import base64
import getpass
import time

from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen
from urllib.error import HTTPError


URL = "http://localhost:8080/api/jobs?limit=1"

password = getpass.getpass("Nexus admin password: ")

credentials = base64.b64encode(
    f"admin:{password}".encode()
).decode()


def send_request(_=None):
    request = Request(
        URL,
        headers={
            "Authorization": f"Basic {credentials}"
        },
    )

    try:
        with urlopen(request, timeout=15) as response:
            return response.status

    except HTTPError as error:
        return error.code

    except Exception as error:
        return type(error).__name__


# Verify authentication before load testing
status = send_request()

print(f"Authentication check: {status}")

if status != 200:
    raise SystemExit(
        "Authentication failed. Check your password."
    )

# Allow rate limiter to recover
time.sleep(3)

print("Starting 100 concurrent requests...")

with ThreadPoolExecutor(max_workers=50) as executor:
    results = list(
        executor.map(send_request, range(100))
    )

print("\nRate limiting results:")

for status, count in Counter(results).items():
    print(f"{status}: {count}")

if 200 in results and 429 in results and all(
    status in (200, 429) for status in results
):
    print("\nPASS: Rate limiting verified.")
else:
    raise SystemExit("\nFAIL: Unexpected results.")