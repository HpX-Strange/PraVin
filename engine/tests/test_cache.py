import asyncio

import pytest

from app.core.cache import InMemoryCache


@pytest.mark.asyncio
async def test_cache_get_set_and_delete() -> None:
    cache = InMemoryCache()

    await cache.set("key", "value")
    assert await cache.get("key") == "value"

    await cache.delete("key")
    assert await cache.get("key") is None


@pytest.mark.asyncio
async def test_cache_expires_after_ttl() -> None:
    cache = InMemoryCache()

    await cache.set("key", "value", ttl=0.01)
    await asyncio.sleep(0.02)

    assert await cache.get("key") is None


@pytest.mark.asyncio
async def test_non_positive_ttl_does_not_store_value() -> None:
    cache = InMemoryCache()

    await cache.set("key", "value", ttl=0)

    assert await cache.get("key") is None
