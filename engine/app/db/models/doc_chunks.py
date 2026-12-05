from typing import Any

from pgvector.sqlalchemy import Vector
from sqlalchemy import ForeignKey, String, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class DocChunk(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "doc_chunks"

    source: Mapped[str] = mapped_column(String(512), nullable=False)
    symbol: Mapped[str | None] = mapped_column(
        String(32),
        ForeignKey("instruments.symbol", ondelete="SET NULL"),
    )
    text: Mapped[str] = mapped_column(Text, nullable=False)
    embedding: Mapped[list[float]] = mapped_column(Vector(384), nullable=False)
    metadata_json: Mapped[dict[str, Any]] = mapped_column(JSONB, nullable=False, default=dict)
