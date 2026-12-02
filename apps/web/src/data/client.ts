import type { components } from "./api-types.ts";

type Fetch = (input: string, init?: RequestInit) => Promise<Response>;

class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function expectOk(response: Response): Response {
  if (!response.ok) {
    throw new ApiError(response.status, `${response.status} ${response.statusText}`);
  }
  return response;
}

type Entry = components["schemas"]["Entry"];
type EntryWrite = components["schemas"]["EntryWrite"];

/** What the screens need from storage. The phone's offline engine will implement this too. */
interface EntryRepository {
  readonly list: () => Promise<Entry[]>;
  readonly save: (date: string, write: EntryWrite) => Promise<Entry>;
  readonly remove: (date: string) => Promise<void>;
}

function apiRepository(fetchImpl: Fetch = globalThis.fetch.bind(globalThis)): EntryRepository {
  return {
    async list() {
      const response = expectOk(await fetchImpl("/api/entries"));
      const entries: Entry[] = await response.json();
      return entries;
    },
    async save(date, write) {
      const response = expectOk(
        await fetchImpl(`/api/entries/${date}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(write),
        }),
      );
      const entry: Entry = await response.json();
      return entry;
    },
    async remove(date) {
      expectOk(await fetchImpl(`/api/entries/${date}`, { method: "DELETE" }));
    },
  };
}

export type { Entry, EntryRepository };
export { ApiError, apiRepository };
