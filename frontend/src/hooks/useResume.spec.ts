import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { useResume } from "./useResume";

describe("useResume", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", vi.fn());
  });

  it("should start in a loading state", () => {
    vi.mocked(fetch).mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useResume());

    expect(result.current).toMatchObject({
      content: null,
      loading: true,
      error: null,
    });

    expect(fetch).toHaveBeenCalledOnce();
  });

  it("should fetch and return resume content", async () => {
    const content = "# My Resume";

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      text: vi.fn().mockResolvedValue(content),
    } as unknown as Response);

    const { result } = renderHook(() => useResume());

    await waitFor(() => {
      expect(result.current.content).toBe(content);
    });

    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/^https:\/\/.*\/.*$/),
      expect.objectContaining({ cache: "no-cache" }),
    );
    expect(result.current.loading).toBe(false);
    expect(result.current.error).toBeNull();
  });

  it("should handle failed requests", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      text: vi.fn(),
    } as unknown as Response);

    const { result } = renderHook(() => useResume());

    await waitFor(() => {
      expect(result.current.error).toBe("Failed to fetch resume");
    });

    expect(fetch).toHaveBeenCalledOnce();
    expect(result.current.loading).toBe(false);
    expect(result.current.content).toBeNull();
  });

  it("should handle empty resume content", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      text: vi.fn().mockResolvedValue("   "),
    } as unknown as Response);

    const { result } = renderHook(() => useResume());

    await waitFor(() => {
      expect(result.current.error).toBe("Resume content is empty");
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.content).toBeNull();
  });

  it("should abort the request when unmounted", () => {
    const abortSpy = vi.spyOn(AbortController.prototype, "abort");

    vi.mocked(fetch).mockReturnValue(new Promise(() => {}));

    const { unmount } = renderHook(() => useResume());

    unmount();

    expect(abortSpy).toHaveBeenCalledOnce();
  });
});
