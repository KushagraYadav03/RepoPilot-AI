from app.db.session import SessionLocal
from app.models.user import User
from app.models.repository import Repository

with SessionLocal() as db:
    print('User 28 exists?', db.get(User,28) is not None)
    print('Repo 1 exists?', db.get(Repository,1) is not None)
