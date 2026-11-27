FROM python:3.12-slim

# Create a non‑root user
RUN adduser --uid 1000 --disabled-password --gecos "" appuser && \
    mkdir -p /app && chown appuser:appuser /app
USER appuser
WORKDIR /app

# Install system build tools (if any native deps are needed)
RUN apt-get update && apt-get install -y --no-install-recommends \
    build-essential && \
    rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

# Copy the application source
COPY . .

# Expose the FastAPI port
EXPOSE 8000

# Start the service with uvicorn (keep‑alive timeout 30 s)
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000", "--timeout-keep-alive", "30"]