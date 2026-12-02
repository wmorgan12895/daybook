"""Application factory: `uvicorn daybook_api.main:create_app --factory`."""

from fastapi import FastAPI

from daybook_api.auth import ensure_sign_in_configured
from daybook_api.offline import block_outbound_network
from daybook_api.routes import router
from daybook_api.service import EntryService
from daybook_api.settings import Settings, load_settings
from daybook_api.static import spa_router
from daybook_api.storage import LocalFolderStore


def create_app(settings: Settings | None = None) -> FastAPI:
    resolved = load_settings() if settings is None else settings
    ensure_sign_in_configured(resolved)
    if resolved.block_network:
        block_outbound_network()
    app = FastAPI(title="Daybook", version="1")
    app.state.entry_service = EntryService(LocalFolderStore(resolved.data_dir))
    app.include_router(router)
    if resolved.static_dir is not None:
        app.include_router(spa_router(resolved.static_dir))
    return app
