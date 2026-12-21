"""Read a synthetic quote from the local AFT example server."""

import argparse
import json
import sys
from http.client import HTTPConnection, HTTPException
from urllib.parse import quote


SYMBOLS = {
    "fresh": "symbol_gold_demo",
    "stale": "symbol_gold_delayed",
    "unavailable": "symbol_gold_empty",
    "missing": "symbol_missing",
}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("case", nargs="?", choices=SYMBOLS, default="fresh")
    case = parser.parse_args().case
    symbol_id = SYMBOLS[case]
    path = "/v1/quotes/" + quote(symbol_id, safe="")

    connection = HTTPConnection("127.0.0.1", 8765, timeout=5)
    try:
        connection.request("GET", path, headers={"Accept": "application/json"})
        response = connection.getresponse()
        payload = json.loads(response.read())
    except (OSError, HTTPException) as error:
        print(f"Local server error: {error}", file=sys.stderr)
        print("Start the server with 'node mock.mjs' in the repository root.", file=sys.stderr)
        return 1
    except ValueError:
        print("The local server returned invalid JSON.", file=sys.stderr)
        return 1
    finally:
        connection.close()

    print(f"Simulated quote for {symbol_id} (HTTP {response.status})")
    if response.status != 200:
        code = payload.get("code", "UNKNOWN_ERROR")
        print(f"{code}: {payload.get('message', 'No details available.')}")
        if case == "missing" and response.status == 404 and code == "NOT_FOUND":
            return 0
        return 1

    data = payload["data"]
    status = payload["meta"]["dataStatus"]
    print(f"Data status: {status}")
    if status == "unavailable":
        print("No current quote is available.")
    if status == "stale" or data["delayed"]:
        print("Caution: this quote is delayed.")

    # Preserve decimal strings exactly, including trailing zeros. Null means missing.
    for field in ("bid", "ask", "last"):
        price = data[field]
        print(f"{field}: {price if price is not None else 'unavailable'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
