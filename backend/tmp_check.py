import os, json, traceback
from dotenv import load_dotenv
load_dotenv()

import os
os.environ['DATABASE_URL'] = 'sqlite:///./test.db'

import os, json, traceback
os.environ['DATABASE_URL'] = 'sqlite:///./test.db'
from fastapi.testclient import TestClient
from app.main import app

from app.main import app
import json

client = TestClient(app)

def print_endpoint(path):
    resp = client.get(path)
    try:
        data = resp.json()
    except Exception:
        data = resp.text
    print(json.dumps({"path": path, "status_code": resp.status_code, "body": data}, indent=2))

if __name__ == "__main__":
    print_endpoint("/health")
    print_endpoint("/db-health")
