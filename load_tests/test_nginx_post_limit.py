from collections import Counter
from concurrent.futures import ThreadPoolExecutor
from urllib.request import Request, urlopen
from urllib.error import HTTPError

URL = "http://localhost:8080/api/jobs"


def send_request(_):
    request = Request(
        URL,
        method="POST",
        data=b"{}",
        headers={
            "Origin": "http://localhost:8080",
            "Content-Type": "application/json",
        },
    )

    try:
        with urlopen(request, timeout=15) as response:
            return response.status

    except HTTPError as error:
        return error.code

    except Exception as error:
        return type(error).__name__


with ThreadPoolExecutor(max_workers=15) as executor:
    results = list(executor.map(send_request, range(15)))

print("\nPOST rate limiting results:")

for status, count in Counter(results).items():
    print(f"{status}: {count}")

if 401 in results and 429 in results and all(
    status in (401, 429) for status in results
):
    print("\nPASS: POST rate limiting verified.")
else:
    raise SystemExit("\nFAIL: Unexpected results.")