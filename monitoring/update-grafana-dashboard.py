#!/usr/bin/env python3
"""Met a jour le dashboard Grafana MaBoutique (fenetre 15 min, refresh 5s, plus de panneaux)."""
import json
import urllib.request
from base64 import b64encode

AUTH = b64encode(b"admin:admin").decode()
HEADERS = {
    "Authorization": f"Basic {AUTH}",
    "Content-Type": "application/json",
    "Accept": "application/json",
}

dashboard = {
    "dashboard": {
        "uid": "maboutique-jvm",
        "title": "MaBoutique - JVM / Spring Boot",
        "tags": ["maboutique", "tp4"],
        "timezone": "browser",
        "schemaVersion": 39,
        "refresh": "5s",
        "time": {"from": "now-15m", "to": "now"},
        "panels": [
            {
                "id": 1,
                "type": "timeseries",
                "title": "Target UP (backend + prometheus)",
                "gridPos": {"h": 7, "w": 12, "x": 0, "y": 0},
                "targets": [{"expr": "up", "legendFormat": "{{job}}"}],
                "fieldConfig": {"defaults": {"min": 0, "max": 1}},
            },
            {
                "id": 2,
                "type": "timeseries",
                "title": "JVM Memory Used",
                "gridPos": {"h": 7, "w": 12, "x": 12, "y": 0},
                "targets": [
                    {
                        "expr": 'jvm_memory_used_bytes{application="ecommerce-api"}',
                        "legendFormat": "{{area}}/{{id}}",
                    }
                ],
                "fieldConfig": {"defaults": {"unit": "bytes"}},
            },
            {
                "id": 3,
                "type": "timeseries",
                "title": "HTTP Requests rate (par URI)",
                "gridPos": {"h": 7, "w": 12, "x": 0, "y": 7},
                "targets": [
                    {
                        "expr": 'sum by (uri) (rate(http_server_requests_seconds_count{application="ecommerce-api"}[1m]))',
                        "legendFormat": "{{uri}}",
                    }
                ],
            },
            {
                "id": 4,
                "type": "timeseries",
                "title": "JVM Threads live / peak",
                "gridPos": {"h": 7, "w": 12, "x": 12, "y": 7},
                "targets": [
                    {
                        "expr": 'jvm_threads_live_threads{application="ecommerce-api"}',
                        "legendFormat": "live",
                    },
                    {
                        "expr": 'jvm_threads_peak_threads{application="ecommerce-api"}',
                        "legendFormat": "peak",
                    },
                ],
            },
            {
                "id": 5,
                "type": "timeseries",
                "title": "CPU process / system",
                "gridPos": {"h": 7, "w": 12, "x": 0, "y": 14},
                "targets": [
                    {
                        "expr": 'process_cpu_usage{application="ecommerce-api"}',
                        "legendFormat": "process",
                    },
                    {
                        "expr": 'system_cpu_usage{application="ecommerce-api"}',
                        "legendFormat": "system",
                    },
                ],
                "fieldConfig": {"defaults": {"unit": "percentunit"}},
            },
            {
                "id": 6,
                "type": "timeseries",
                "title": "HTTP moyenne duree requete",
                "gridPos": {"h": 7, "w": 12, "x": 12, "y": 14},
                "targets": [
                    {
                        "expr": 'rate(http_server_requests_seconds_sum{application="ecommerce-api"}[1m]) / rate(http_server_requests_seconds_count{application="ecommerce-api"}[1m])',
                        "legendFormat": "{{uri}}",
                    }
                ],
                "fieldConfig": {"defaults": {"unit": "s"}},
            },
        ],
    },
    "overwrite": True,
}

req = urllib.request.Request(
    "http://127.0.0.1:3001/api/dashboards/db",
    data=json.dumps(dashboard).encode("utf-8"),
    headers=HEADERS,
    method="POST",
)
with urllib.request.urlopen(req, timeout=15) as resp:
    print(resp.read().decode("utf-8"))
