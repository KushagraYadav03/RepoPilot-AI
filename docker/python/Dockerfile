FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1
ENV PYTHONUNBUFFERED=1

RUN useradd --uid 10001 --create-home sandbox

RUN pip install --no-cache-dir pytest==8.3.5

WORKDIR /workspace

USER 10001:10001

CMD ["python", "--version"]
