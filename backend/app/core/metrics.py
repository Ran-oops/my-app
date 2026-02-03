"""Monitoring and metrics collection for the API."""

import time
import psutil
from typing import Dict, Any
from collections import deque
from functools import wraps
from app.core.config import Settings, get_settings


class MetricsTracker:
    """Track API metrics and performance data."""

    def __init__(self):
        self.request_counts: Dict[str, int] = {}
        self.request_times: Dict[str, deque] = {}
        self.error_counts: Dict[str, int] = {}
        self.start_time = time.time()

    def track_request(self, endpoint: str, duration: float, status_code: int):
        """Track a request to an endpoint."""
        if endpoint not in self.request_counts:
            self.request_counts[endpoint] = 0
        self.request_counts[endpoint] += 1

        if endpoint not in self.request_times:
            self.request_times[endpoint] = deque(maxlen=100)
        self.request_times[endpoint].append(duration)

        if status_code >= 400:
            error_key = f"{endpoint}_{status_code}"
            if error_key not in self.error_counts:
                self.error_counts[error_key] = 0
            self.error_counts[error_key] += 1

    def get_average_time(self, endpoint: str) -> float:
        """Get average request time for an endpoint."""
        if endpoint not in self.request_times or not self.request_times[endpoint]:
            return 0.0
        return sum(self.request_times[endpoint]) / len(self.request_times[endpoint])

    def get_p95_time(self, endpoint: str) -> float:
        """Get 95th percentile request time for an endpoint."""
        if endpoint not in self.request_times or not self.request_times[endpoint]:
            return 0.0
        times = sorted(list(self.request_times[endpoint]))
        idx = int(len(times) * 0.95)
        return times[idx] if idx < len(times) else times[-1]

    def get_metrics(self) -> Dict[str, Any]:
        """Get all metrics in Prometheus-style format."""
        return {
            "uptime_seconds": time.time() - self.start_time,
            "requests": self.request_counts,
            "request_times_avg": {k: self.get_average_time(k) for k in self.request_times},
            "request_times_p95": {k: self.get_p95_time(k) for k in self.request_times},
            "errors": self.error_counts,
        }


_tracker: MetricsTracker = None


def get_tracker() -> MetricsTracker:
    """Get the singleton metrics tracker."""
    global _tracker
    if _tracker is None:
        _tracker = MetricsTracker()
    return _tracker


def reset_tracker():
    """Reset metrics - for testing purposes."""
    global _tracker
    _tracker = None


def track_metrics(endpoint: str):
    """Decorator to track metrics for an endpoint."""

    def decorator(func):
        @wraps(func)
        async def wrapper(*args, **kwargs):
            start_time = time.time()
            status_code = 200
            try:
                result = await func(*args, **kwargs)
                return result
            except Exception as e:
                status_code = getattr(e, "status_code", 500)
                raise
            finally:
                duration = time.time() - start_time
                get_tracker().track_request(endpoint, duration, status_code)

        return wrapper

    return decorator


def get_system_metrics() -> Dict[str, Any]:
    """Get system resource metrics."""
    process = psutil.Process()
    return {
        "cpu_percent": psutil.cpu_percent(interval=1),
        "memory_percent": psutil.virtual_memory().percent,
        "memory_available_mb": psutil.virtual_memory().available / (1024 * 1024),
        "memory_used_mb": psutil.virtual_memory().used / (1024 * 1024),
        "disk_usage_percent": psutil.disk_usage("/").percent
        if hasattr(psutil, "disk_usage")
        else 0,
        "process_memory_mb": process.memory_info().rss / (1024 * 1024),
        "process_cpu_percent": process.cpu_percent(),
    }


def format_prometheus_metrics(metrics: Dict[str, Any], system: Dict[str, Any]) -> str:
    """Format metrics in Prometheus text format for scraping."""
    lines = [
        "# HELP style_transfer_uptime_seconds Uptime of the service in seconds",
        "# TYPE style_transfer_uptime_seconds gauge",
        f"style_transfer_uptime_seconds {metrics['uptime_seconds']}",
        "",
        "# HELP style_transfer_requests_total Total number of requests",
        "# TYPE style_transfer_requests_total counter",
    ]

    for endpoint, count in metrics["requests"].items():
        safe_endpoint = endpoint.replace("/", "_").replace("-", "_").strip("_")
        lines.append(f'style_transfer_requests_total{{endpoint="{endpoint}"}} {count}')

    lines.extend(
        [
            "",
            "# HELP style_transfer_request_duration_seconds Average request duration",
            "# TYPE style_transfer_request_duration_seconds gauge",
        ]
    )

    for endpoint, avg_time in metrics["request_times_avg"].items():
        safe_endpoint = endpoint.replace("/", "_").replace("-", "_").strip("_")
        lines.append(
            f'style_transfer_request_duration_seconds{{endpoint="{endpoint}",quantile="0.5"}} {avg_time}'
        )

    for endpoint, p95_time in metrics["request_times_p95"].items():
        safe_endpoint = endpoint.replace("/", "_").replace("-", "_").strip("_")
        lines.append(
            f'style_transfer_request_duration_seconds{{endpoint="{endpoint}",quantile="0.95"}} {p95_time}'
        )

    lines.extend(
        [
            "",
            "# HELP style_transfer_errors_total Total number of errors",
            "# TYPE style_transfer_errors_total counter",
        ]
    )

    for error_key, count in metrics["errors"].items():
        safe_key = error_key.replace("/", "_").replace("-", "_").strip("_")
        lines.append(f'style_transfer_errors_total{{error="{safe_key}"}} {count}')

    lines.extend(
        [
            "",
            "# HELP style_transfer_cpu_percent CPU usage percentage",
            "# TYPE style_transfer_cpu_percent gauge",
            f"style_transfer_cpu_percent {system['cpu_percent']}",
            "",
            "# HELP style_transfer_memory_percent Memory usage percentage",
            "# TYPE style_transfer_memory_percent gauge",
            f"style_transfer_memory_percent {system['memory_percent']}",
            "",
            "# HELP style_transfer_memory_available_mb Available memory in MB",
            "# TYPE style_transfer_memory_available_mb gauge",
            f"style_transfer_memory_available_mb {system['memory_available_mb']}",
        ]
    )

    return "\n".join(lines)
