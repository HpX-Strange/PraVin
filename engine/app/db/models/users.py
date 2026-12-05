from decimal import Decimal
from uuid import UUID

from sqlalchemy import ForeignKey, Numeric, String, Uuid
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class User(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "users"

    email: Mapped[str] = mapped_column(String(320), nullable=False, unique=True)
    password_hash: Mapped[str | None] = mapped_column(String(255))


class UserSettings(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "user_settings"

    user_id: Mapped[UUID] = mapped_column(
        Uuid(as_uuid=True),
        ForeignKey("users.id", ondelete="CASCADE"),
        nullable=False,
        unique=True,
        index=True,
    )
    base_currency: Mapped[str] = mapped_column(
        String(3),
        nullable=False,
        default="INR",
        server_default="INR",
    )
    benchmark_symbol: Mapped[str] = mapped_column(
        String(32),
        nullable=False,
        default="^NSEI",
        server_default="^NSEI",
    )
    risk_free_rate: Mapped[Decimal] = mapped_column(
        Numeric(9, 6),
        nullable=False,
        default=Decimal("0.06"),
        server_default="0.06",
    )
    cost_basis_method: Mapped[str] = mapped_column(
        String(32),
        nullable=False,
        default="FIFO",
        server_default="FIFO",
    )
