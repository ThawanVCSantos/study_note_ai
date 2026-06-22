from sqlalchemy import MetaData
from sqlalchemy.orm import DeclarativeBase

metadata = MetaData(schema="study")


class Base(DeclarativeBase):
    metadata = metadata
