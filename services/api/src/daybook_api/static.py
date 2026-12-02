"""Serves the built web app from the same origin as the API, falling back to index.html."""

from pathlib import Path

from fastapi import APIRouter, HTTPException, status
from fastapi.responses import FileResponse


def spa_router(static_dir: Path) -> APIRouter:
    root = static_dir.resolve()
    index = root / "index.html"

    def serve(path: str) -> FileResponse:
        if path == "api" or path.startswith("api/"):
            raise HTTPException(status_code=status.HTTP_404_NOT_FOUND)
        candidate = (root / path).resolve()
        if candidate.is_relative_to(root) and candidate.is_file():
            return FileResponse(candidate)
        return FileResponse(index, headers={"Cache-Control": "no-cache"})

    router = APIRouter()
    router.add_api_route("/{path:path}", serve, methods=["GET"], include_in_schema=False)
    return router
