import { describe, expect, it } from "vitest";
import { ApiError, apiRepository, type DiaryEntry } from "./client.ts";

const entry: DiaryEntry = {
  schemaVersion: 1,
  date: "2026-11-25",
  heading: "",
  body: "Worked from home.",
  updatedAt: "2026-11-25T12:00:00Z",
};

function respondWith(response: Response) {
  return () => Promise.resolve(response);
}

describe("apiRepository", () => {
  it("returns the entries and the stored entry the server sends", async () => {
    expect(await apiRepository(respondWith(Response.json([entry]))).list()).toEqual([entry]);
    const write = { heading: "", body: entry.body, updatedAt: entry.updatedAt };
    const saved = await apiRepository(respondWith(Response.json(entry))).save(entry.date, write);
    expect(saved).toEqual(entry);
  });

  it("rejects a response that is not an entry rather than showing it", async () => {
    const broken = { ...entry, date: "25/11/2026" };
    await expect(apiRepository(respondWith(Response.json([broken]))).list()).rejects.toThrow();
    await expect(apiRepository(respondWith(Response.json({}))).list()).rejects.toThrow();
  });

  it("turns HTTP failures into ApiError", async () => {
    const repository = apiRepository(respondWith(new Response("no", { status: 500 })));
    await expect(repository.list()).rejects.toBeInstanceOf(ApiError);
    await expect(repository.remove("2026-11-25")).rejects.toMatchObject({ status: 500 });
  });
});
