"""Who is making the request.

Sign-in does not exist yet, so the app only starts in local mode, where every request is the
built-in local user.
"""

from daybook_api.settings import Environment, Settings
from daybook_api.users import LOCAL_USER, UserId


class SignInNotConfiguredError(RuntimeError):
    pass


def ensure_sign_in_configured(settings: Settings) -> None:
    if settings.environment is not Environment.LOCAL:
        msg = (
            f"DAYBOOK_ENV={settings.environment.value} requires sign-in, which is not "
            "implemented; only DAYBOOK_ENV=local may start without it"
        )
        raise SignInNotConfiguredError(msg)


def current_user() -> UserId:
    return LOCAL_USER
