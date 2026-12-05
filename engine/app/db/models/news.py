from datetime import datetime

from sqlalchemy import DateTime, Float, ForeignKey, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class News(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "news"

    symbol: Mapped[str | None] = mapped_column(
        String(32),
        ForeignKey("instruments.symbol", ondelete="SET NULL"),
        index=True,
    )
    headline: Mapped[str] = mapped_column(String(1000), nullable=False)
    url: Mapped[str] = mapped_column(Text, nullable=False)
    published_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), nullable=False)
    sentiment_label: Mapped[str | None] = mapped_column(String(32))
    sentiment_score: Mapped[float | None] = mapped_column(Float)
