import { z } from "zod";
import type { components } from "./api-types.ts";

type Fetch = (input: string, init?: RequestInit) => Promise<Response>;

type DiaryEntry = components["schemas"]["DiaryEntry"];
type DiaryEntryWrite = components["schemas"]["DiaryEntryWrite"];

const diaryEntrySchema = z.object({
  schemaVersion: z.literal(1),
  date: z.iso.date(),
  heading: z.string(),
  body: z.string(),
  updatedAt: z.iso.datetime({ offset: true }),
}) satisfies z.ZodType<DiaryEntry>;

const diaryEntryListSchema = z.array(diaryEntrySchema);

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

/** What the screens need from storage. The phone's offline engine will implement this too. */
interface DiaryEntryRepository {
  readonly list: () => Promise<DiaryEntry[]>;
  readonly save: (date: string, write: DiaryEntryWrite) => Promise<DiaryEntry>;
  readonly remove: (date: string) => Promise<void>;
}

function apiRepository(fetchImpl: Fetch = globalThis.fetch.bind(globalThis)): DiaryEntryRepository {
  return {
    async list() {
      const response = expectOk(await fetchImpl("/api/entries"));
      return diaryEntryListSchema.parse(await response.json());
    },
    async save(date, write) {
      const response = expectOk(
        await fetchImpl(`/api/entries/${date}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(write),
        }),
      );
      return diaryEntrySchema.parse(await response.json());
    },
    async remove(date) {
      expectOk(await fetchImpl(`/api/entries/${date}`, { method: "DELETE" }));
    },
  };
}

export type { DiaryEntry, DiaryEntryRepository };
export { ApiError, apiRepository };
