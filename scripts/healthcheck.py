"""Petit script utilitaire — vérifie que l'API locale répond (utilisé aussi pour Bandit SAST)."""
from __future__ import annotations

import json
import urllib.error
import urllib.request


def check(url: str = "http://127.0.0.1:8083/actuator/health") -> dict:
    try:
        with urllib.request.urlopen(url, timeout=5) as resp:
            body = resp.read().decode("utf-8")
            data = json.loads(body)
            return {"ok": True, "status": data.get("status"), "url": url}
    except urllib.error.URLError as exc:
        return {"ok": False, "error": str(exc), "url": url}


if __name__ == "__main__":
    result = check()
    print(json.dumps(result, ensure_ascii=False, indent=2))
