import datetime as dt
from typing import Annotated

from fastapi import APIRouter, Depends, HTTPException, Request, Response, status

from daybook_api.auth import current_user
from daybook_api.models import DiaryEntry, DiaryEntryWrite, Health
from daybook_api.service import EntryService
from daybook_api.users import UserId

router = APIRouter(prefix="/api")


def _service(request: Request) -> EntryService:
    service: EntryService = request.app.state.entry_service
    return service


Service = Annotated[EntryService, Depends(_service)]
User = Annotated[UserId, Depends(current_user)]


@router.get("/health")
def health() -> Health:
    return Health()


@router.get("/entries")
def list_entries(service: Service, user: User) -> list[DiaryEntry]:
    return service.list_entries(user)


@router.get("/entries/{day}", responses={404: {"description": "No entry for this day"}})
def get_entry(day: dt.date, service: Service, user: User) -> DiaryEntry:
    entry = service.get_entry(user, day)
    if entry is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="No entry for this day")
    return entry


@router.put("/entries/{day}")
def put_entry(day: dt.date, write: DiaryEntryWrite, service: Service, user: User) -> DiaryEntry:
    return service.save_entry(user, day, write)


@router.delete("/entries/{day}", status_code=status.HTTP_204_NO_CONTENT)
def delete_entry(day: dt.date, service: Service, user: User) -> Response:
    service.delete_entry(user, day)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
