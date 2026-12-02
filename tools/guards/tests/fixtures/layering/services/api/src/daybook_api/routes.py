import shutil
from pathlib import Path

from daybook_api.storage.local import LocalFolderStore


def leak(path: Path) -> str:
    shutil.copy(path, path)
    with open(path) as handle:
        handle.read()
    return path.read_text() + str(LocalFolderStore)
