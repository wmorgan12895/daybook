from collections.abc import Callable, Iterator
from pathlib import Path

import pytest
from fastapi.testclient import TestClient
from hypothesis import settings

from daybook_api.main import create_app
from daybook_api.settings import Environment, Settings
from daybook_api.storage import EntryStore, LocalFolderStore

settings.register_profile("daybook", max_examples=500)
settings.load_profile("daybook")


def local_settings(data_dir: Path, static_dir: Path | None = None) -> Settings:
    return Settings(
        environment=Environment.LOCAL,
        data_dir=data_dir,
        static_dir=static_dir,
        block_network=False,
    )


MakeSettings = Callable[[Path, Path | None], Settings]


@pytest.fixture
def make_settings() -> MakeSettings:
    return local_settings


@pytest.fixture
def client(tmp_path: Path) -> Iterator[TestClient]:
    with TestClient(create_app(local_settings(tmp_path))) as test_client:
        yield test_client


@pytest.fixture(params=["local"])
def store(request: pytest.FixtureRequest, tmp_path: Path) -> EntryStore:
    """Every storage backend must pass the same suite; the GCS backend joins in phase 3."""
    backends: dict[str, EntryStore] = {"local": LocalFolderStore(tmp_path)}
    backend: str = request.param
    return backends[backend]
