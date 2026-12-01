import os, json
from dotenv import load_dotenv
load_dotenv()
# Override DB to an in‑memory SQLite for safety
os.environ.setdefault('DATABASE_URL', 'sqlite:///./test.db')

from fastapi.testclient import TestClient
from app.main import app

client = TestClient(app)

def check(path):
    resp = client.get(path)
    try:
        body = resp.json()
    except Exception:
        body = resp.text
    return {"status_code": resp.status_code, "body": body}

if __name__ == '__main__':
    result = {
        "health": check('/health'),
        "db_health": check('/db-health')
    }
    print(json.dumps(result, indent=2))
