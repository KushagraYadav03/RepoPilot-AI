import os, json, traceback
from fastapi.testclient import TestClient

# Override database URL to use in-memory SQLite for health check
os.environ['DATABASE_URL'] = 'sqlite:///:memory:'

try:
    from app.main import app
except Exception as e:
    print('Failed to import app:', e)
    traceback.print_exc()
    raise

client = TestClient(app)

def check_endpoint(path):
    resp = client.get(path)
    try:
        data = resp.json()
    except Exception:
        data = resp.text
    return {"status_code": resp.status_code, "body": data}

print('Starting health checks')
if __name__ == "__main__":
    try:
        print('Running health checks')
        health = check_endpoint("/health")
        db_health = check_endpoint("/db-health")
        print('Results:', json.dumps({"health": health, "db_health": db_health}, indent=2))
    except Exception as e:
        print('Error during health checks:', e)
        traceback.print_exc()

    try:
        health = check_endpoint("/health")
        db_health = check_endpoint("/db-health")
        print(json.dumps({"health": health, "db_health": db_health}, indent=2))
    except Exception as e:
        print('Error during health checks:', e)
        traceback.print_exc()
