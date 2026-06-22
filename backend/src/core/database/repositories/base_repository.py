from __future__ import annotations

from typing import Generic, TypeVar
from uuid import UUID

from sqlalchemy import exists, select
from sqlalchemy.orm import Session

from src.core.database.base import Base

Entity = TypeVar("Entity", bound=Base)
EntityId = TypeVar("EntityId", bound=UUID)


class BaseRepository(Generic[Entity, EntityId]):
    def __init__(self, session: Session, entity_class: type[Entity], entity_id_class: type[EntityId]) -> None:
        self.session = session
        self.entity_class = entity_class
        self.entity_id_class = entity_id_class

    def find_by_id(self, entity_id: EntityId) -> Entity | None:
        return self.session.get(self.entity_class, entity_id)

    def exists_by_id(self, entity_id: EntityId) -> bool:
        statement = select(exists().where(self.entity_class.id == entity_id))
        return bool(self.session.scalar(statement))

    def find_all(self) -> list[Entity]:
        statement = select(self.entity_class)

        return list(self.session.scalars(statement).all())

    def save(self, entity: Entity) -> Entity:
        self.session.add(entity)
        return entity

    def delete(self, entity: Entity) -> None:
        self.session.delete(entity)
