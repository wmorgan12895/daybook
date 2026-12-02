from typing import cast

import pytest
from hypothesis import settings

value = cast("int", "1")  # noqa
other = value + 1  # type: ignore
maybe = other  # pyright: ignore[reportUnknownVariableType]


@pytest.mark.skip
@settings(max_examples=10, deadline=None)
def test_weak() -> None:
    pass
