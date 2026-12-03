import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { debounce } from "./debounce.ts";

describe("debounce", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("saves once after typing pauses", () => {
    const run = vi.fn<() => void>();
    const saver = debounce(run, 600);
    saver.schedule();
    vi.advanceTimersByTime(500);
    saver.schedule();
    vi.advanceTimersByTime(500);
    expect(run).not.toHaveBeenCalled();
    vi.advanceTimersByTime(100);
    expect(run).toHaveBeenCalledOnce();
  });

  it("saves a waiting change immediately when flushed, and only once", () => {
    const run = vi.fn<() => void>();
    const saver = debounce(run, 600);
    saver.schedule();
    saver.flushPending();
    vi.advanceTimersByTime(1000);
    expect(run).toHaveBeenCalledOnce();
    saver.flushPending();
    expect(run).toHaveBeenCalledOnce();
  });
});
