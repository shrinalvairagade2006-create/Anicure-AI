from sqlalchemy import create_engine, inspect, text
from sqlalchemy.orm import declarative_base, sessionmaker

DATABASE_URL = "sqlite:///./vetvision.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)

Base = declarative_base()


def ensure_compatibility_columns():
    """Add nullable fields needed by VETCARE to an existing SQLite database."""
    inspector = inspect(engine)
    if "pets" not in inspector.get_table_names():
        return

    existing_columns = {
        column["name"] for column in inspector.get_columns("pets")
    }

    with engine.begin() as connection:
        if "temperature" not in existing_columns:
            connection.execute(text("ALTER TABLE pets ADD COLUMN temperature FLOAT"))
        if "photo_path" not in existing_columns:
            connection.execute(text("ALTER TABLE pets ADD COLUMN photo_path VARCHAR"))


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()