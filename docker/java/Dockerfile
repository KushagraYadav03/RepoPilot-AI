FROM eclipse-temurin:21-jdk-jammy

RUN apt-get update \
    && apt-get install -y --no-install-recommends curl ca-certificates \
    && rm -rf /var/lib/apt/lists/*

RUN mkdir -p /opt/junit

RUN curl -fsSL \
    https://repo.maven.apache.org/maven2/org/junit/platform/junit-platform-console-standalone/1.11.4/junit-platform-console-standalone-1.11.4.jar \
    -o /opt/junit/junit-platform-console-standalone.jar

RUN useradd --uid 10001 --create-home sandbox

WORKDIR /workspace

USER 10001:10001

CMD ["java", "-version"]
