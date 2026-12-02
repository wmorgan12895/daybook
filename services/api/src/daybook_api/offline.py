"""Verify mode: any outbound connection that is not loopback fails loudly.

Uses an audit hook, which cannot be removed once installed, so it only runs when
DAYBOOK_BLOCK_NETWORK=1.
"""

import ipaddress
import socket
import sys


class OutboundNetworkBlockedError(ConnectionError):
    pass


def _is_local(sock: socket.socket, address: object) -> bool:
    if sock.family == socket.AF_UNIX:
        return True
    match address:
        case (str() as host, int()) | (str() as host, int(), int(), int()):
            pass
        case _:
            return False
    if host == "localhost":
        return True
    try:
        return ipaddress.ip_address(host).is_loopback
    except ValueError:
        return False


def _audit(event: str, args: tuple[object, ...]) -> None:
    if event != "socket.connect":
        return
    sock, address = args[0], args[1]
    if isinstance(sock, socket.socket) and not _is_local(sock, address):
        msg = f"outbound network blocked in verify mode: {address!r}"
        raise OutboundNetworkBlockedError(msg)


def block_outbound_network() -> None:
    sys.addaudithook(_audit)
