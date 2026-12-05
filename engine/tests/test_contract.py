import re
from pathlib import Path

import pytest

from app.schemas import models

REPOSITORY_ROOT = Path(__file__).resolve().parents[2]
FRONTEND_TYPES = REPOSITORY_ROOT / "web" / "src" / "api" / "types.ts"


def test_frontend_types_have_backend_schema_names() -> None:
    if not FRONTEND_TYPES.is_file():
        pytest.skip("web/src/api/types.ts is not present")

    frontend_source = FRONTEND_TYPES.read_text(encoding="utf-8")
    exported_names = set(re.findall(r"^export\s+type\s+(\w+)", frontend_source, re.MULTILINE))
    missing_names = sorted(name for name in exported_names if not hasattr(models, name))

    assert not missing_names, f"Missing same-named Pydantic schemas: {', '.join(missing_names)}"
