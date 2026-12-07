from sqlmodel import Session, create_engine

from core.config import settings

engine = create_engine(settings.DATABASE_URL, echo=False, pool_pre_ping=True, pool_recycle=3600)


def get_session():
    with Session(engine, autocommit=False, autoflush=False) as session:
        yield session
