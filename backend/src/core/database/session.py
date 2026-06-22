from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

from src.core.config.settings import settings

engine = create_engine(
    settings.database.url,
    echo=False,
)

SessionLocal = sessionmaker(
    bind=engine,
    autoflush=False,
    autocommit=False,
)
