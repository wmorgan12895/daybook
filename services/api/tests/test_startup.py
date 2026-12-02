import socket
from pathlib import Path

import pytest

from daybook_api.auth import SignInNotConfiguredError
from daybook_api.main import create_app
from daybook_api.offline import OutboundNetworkBlockedError, block_outbound_network
from daybook_api.settings import Environment, Settings, SettingsError, load_settings


def test_non_local_environment_refuses_to_start(tmp_path: Path) -> None:
    settings = Settings(
        environment=Environment.CLOUD,
        data_dir=tmp_path,
        static_dir=None,
        block_network=False,
    )
    with pytest.raises(SignInNotConfiguredError):
        create_app(settings)


def test_cloud_environment_from_process_config_refuses_to_start(tmp_path: Path) -> None:
    settings = load_settings({"DAYBOOK_ENV": "cloud", "DAYBOOK_DATA_DIR": str(tmp_path)})
    with pytest.raises(SignInNotConfiguredError):
        create_app(settings)


def test_environment_is_required(tmp_path: Path) -> None:
    with pytest.raises(SettingsError, match="DAYBOOK_ENV"):
        load_settings({"DAYBOOK_DATA_DIR": str(tmp_path)})


def test_unknown_environment_rejected(tmp_path: Path) -> None:
    with pytest.raises(SettingsError, match="one of"):
        load_settings({"DAYBOOK_ENV": "prod", "DAYBOOK_DATA_DIR": str(tmp_path)})


def test_local_settings_parse(tmp_path: Path) -> None:
    settings = load_settings(
        {
            "DAYBOOK_ENV": "local",
            "DAYBOOK_DATA_DIR": str(tmp_path),
            "DAYBOOK_STATIC_DIR": str(tmp_path / "static"),
            "DAYBOOK_BLOCK_NETWORK": "1",
        },
    )
    assert settings == Settings(
        environment=Environment.LOCAL,
        data_dir=tmp_path,
        static_dir=tmp_path / "static",
        block_network=True,
    )


def test_block_network_refuses_outbound_but_allows_loopback() -> None:
    block_outbound_network()
    with (
        socket.socket(socket.AF_INET, socket.SOCK_STREAM) as outbound,
        pytest.raises(OutboundNetworkBlockedError),
    ):
        outbound.connect(("192.0.2.1", 80))
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as server:
        server.bind(("127.0.0.1", 0))
        server.listen()
        with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as loopback:
            loopback.connect(server.getsockname())
