import asyncio
from time import monotonic
from typing import Protocol, runtime_checkable

from fastapi import Request


@runtime_checkable
class CacheBackend(Protocol):
    async def get(self, key: str) -> object | None: ...

    async def set(self, key: str, value: object, ttl: float | None = None) -> None: ...

    async def delete(self, key: str) -> None: ...


class InMemoryCache:
    def __init__(self) -> None:
        self._values: dict[str, tuple[object, float | None]] = {}
        self._lock = asyncio.Lock()

    async def get(self, key: str) -> object | None:
        async with self._lock:
            entry = self._values.get(key)
            if entry is None:
                return None

            value, expires_at = entry
            if expires_at is not None and expires_at <= monotonic():
                del self._values[key]
                return None
            return value

    async def set(self, key: str, value: object, ttl: float | None = None) -> None:
        async with self._lock:
            if ttl is not None and ttl <= 0:
                self._values.pop(key, None)
                return
            expires_at = monotonic() + ttl if ttl is not None else None
            self._values[key] = (value, expires_at)

    async def delete(self, key: str) -> None:
        async with self._lock:
            self._values.pop(key, None)


def get_cache(request: Request) -> CacheBackend:
    cache = request.app.state.cache
    if not isinstance(cache, CacheBackend):
        raise RuntimeError("The configured cache does not implement CacheBackend")
    return cache
