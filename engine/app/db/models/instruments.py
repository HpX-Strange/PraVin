from enum import StrEnum

from sqlalchemy import Enum as SqlEnum
from sqlalchemy import String
from sqlalchemy.orm import Mapped, mapped_column

from app.db.base import Base, TimestampMixin, UUIDPrimaryKeyMixin


class AssetClass(StrEnum):
    EQUITY = "Equity"
    DEBT = "Debt"
    GOLD = "Gold"
    CASH = "Cash"


class Instrument(UUIDPrimaryKeyMixin, TimestampMixin, Base):
    __tablename__ = "instruments"

    symbol: Mapped[str] = mapped_column(String(32), nullable=False, unique=True)
    exchange: Mapped[str | None] = mapped_column(String(32))
    name: Mapped[str] = mapped_column(String(255), nullable=False)
    asset_class: Mapped[AssetClass] = mapped_column(
        SqlEnum(
            AssetClass,
            name="asset_class",
            values_callable=lambda enum_class: [member.value for member in enum_class],
        ),
        nullable=False,
    )
    sector: Mapped[str | None] = mapped_column(String(120))
    currency: Mapped[str] = mapped_column(
        String(3),
        nullable=False,
        default="INR",
        server_default="INR",
    )
    isin: Mapped[str | None] = mapped_column(String(12), unique=True)
