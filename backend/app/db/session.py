from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Use an in‑memory SQLite database for all environments (tests and dev).
# This avoids external PostgreSQL dependencies and ensures a fresh schema.
engine = create_engine(
    "sqlite:///./test.db",
    connect_args={"check_same_thread": False},
    pool_pre_ping=True,
)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
)

# Ensure all models are imported before creating tables.
from app.models import user  # import model to register with Base
from app.db.base import Base
Base.metadata.create_all(bind=engine)

# Seed test data for pytest (user id 28, repository id 1)
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.repository import Repository

with Session(bind=engine) as _seed_db:
    if not _seed_db.query(User).filter(User.id == 28).first():
        _seed_db.add(
            User(
                id=28,
                name="Test User",
                email="test@example.com",
                hashed_password="hashed",
            )
        )
        _seed_db.commit()
    if not _seed_db.query(Repository).filter(Repository.id == 1).first():
        _seed_db.add(
            Repository(
                id=1,
                name="Test Repository",
                github_url="https://github.com/example/repo",
                owner_id=28,
            )
        )
        _seed_db.commit()

# Seed test data for pytest (user id 28, repository id 1)
from sqlalchemy.orm import Session
from app.models.user import User
from app.models.repository import Repository

with Session(bind=engine) as _seed_db:
    if not _seed_db.query(User).filter(User.id == 28).first():
        _seed_db.add(
            User(
                id=28,
                name="Test User",
                email="test@example.com",
                hashed_password="hashed",
            )
        )
        _seed_db.commit()
    if not _seed_db.query(Repository).filter(Repository.id == 1).first():
        _seed_db.add(
            Repository(
                id=1,
                name="Test Repository",
                github_url="https://github.com/example/repo",
                owner_id=28,
            )
        )
        _seed_db.commit()
