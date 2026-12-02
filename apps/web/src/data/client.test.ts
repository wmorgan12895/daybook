import { describe, expect, it } from "vitest";
import { ApiError, apiRepository, type Entry } from "./client.ts";

const entry: Entry = {
  schemaVersion: 1,
  date: "2026-11-25",
  heading: "",
  body: "Worked from home.",
  updatedAt: "2026-11-25T12:00:00Z",
};

interface Call {
  readonly url: string;
  readonly init: RequestInit | undefined;
}

function fakeFetch(response: Response, calls: Call[]) {
  return (url: string, init?: RequestInit) => {
    calls.push({ url, init });
    return Promise.resolve(response);
  };
}

describe("apiRepository", () => {
  it("lists entries", async () => {
    const calls: Call[] = [];
    const repository = apiRepository(fakeFetch(Response.json([entry]), calls));
    expect(await repository.list()).toEqual([entry]);
    expect(calls.map((call) => call.url)).toEqual(["/api/entries"]);
  });

  it("saves with PUT and returns the stored entry", async () => {
    const calls: Call[] = [];
    const repository = apiRepository(fakeFetch(Response.json(entry), calls));
    const write = { heading: "", body: "Worked from home.", updatedAt: entry.updatedAt };
    expect(await repository.save("2026-11-25", write)).toEqual(entry);
    expect(calls[0]?.url).toBe("/api/entries/2026-11-25");
    expect(calls[0]?.init?.method).toBe("PUT");
    expect(calls[0]?.init?.body).toBe(JSON.stringify(write));
  });

  it("removes with DELETE", async () => {
    const calls: Call[] = [];
    const repository = apiRepository(fakeFetch(new Response(null, { status: 204 }), calls));
    await repository.remove("2026-11-25");
    expect(calls[0]?.init?.method).toBe("DELETE");
  });

  it("turns HTTP failures into ApiError", async () => {
    const repository = apiRepository(fakeFetch(new Response("no", { status: 500 }), []));
    await expect(repository.list()).rejects.toBeInstanceOf(ApiError);
    await expect(repository.remove("2026-11-25")).rejects.toMatchObject({ status: 500 });
  });
});
