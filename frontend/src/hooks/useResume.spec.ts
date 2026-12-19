import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import useResume from "./useResume";

describe("useResume", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("starts in a loading state", () => {
    vi.mocked(fetch).mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useResume());

    expect(result.current).toEqual({
      content: undefined,
      loading: true,
      error: false,
    });

    expect(fetch).toHaveBeenCalledOnce();
  });

  it("fetches and returns resume content", async () => {
    const content = "# My Resume";

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      text: vi.fn().mockResolvedValue(content),
    } as unknown as Response);

    const { result } = renderHook(() => useResume());

    await waitFor(() => {
      expect(result.current.content).toBe(content);
    });

    expect(fetch).toHaveBeenCalledOnce();
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBe(false);
  });

  it("handles failed requests", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      text: vi.fn(),
    } as unknown as Response);

    const { result } = renderHook(() => useResume());

    await waitFor(() => {
      expect(result.current.error).toBe(true);
    });

    expect(fetch).toHaveBeenCalledOnce();
    expect(result.current.loading).toBe(false);
    expect(result.current.content).toBeUndefined();
  });

  it("handles empty resume content", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      text: vi.fn().mockResolvedValue("   "),
    } as unknown as Response);

    const { result } = renderHook(() => useResume());

    await waitFor(() => {
      expect(result.current.error).toBe(true);
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.content).toBeUndefined();
  });

  it("aborts the request when unmounted", () => {
    const abortSpy = vi.spyOn(AbortController.prototype, "abort");

    vi.mocked(fetch).mockReturnValue(new Promise(() => {}));

    const { unmount } = renderHook(() => useResume());

    unmount();

    expect(abortSpy).toHaveBeenCalledOnce();
  });
});
