import os, traceback, json
os.environ.setdefault('DATABASE_URL', 'sqlite:///./test.db')
try:
    from app.main import app
    print('✅ app imported successfully')
except Exception as e:
    print('❌ import failed')
    traceback.print_exc()
