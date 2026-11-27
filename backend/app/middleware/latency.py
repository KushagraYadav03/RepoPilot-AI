import time
import logging
from fastapi import Request

logger = logging.getLogger("latency")

async def add_latency_header(request: Request, call_next):
    start = time.time()
    response = await call_next(request)
    duration_ms = (time.time() - start) * 1000
    response.headers["X-Process-Time-Ms"] = str(round(duration_ms, 2))
    logger.info(
        "Request %s %s completed in %.2f ms",
        request.method,
        request.url.path,
        duration_ms,
    )
    return response
