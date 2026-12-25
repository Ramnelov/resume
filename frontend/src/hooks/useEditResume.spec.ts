import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { useEditResume } from "./useEditResume";

describe("useEditResume", () => {
  beforeEach(() => {
    vi.stubEnv("DEV", false);
    vi.stubGlobal("fetch", vi.fn());
  });

  it("should start in a loading state", () => {
    vi.mocked(fetch).mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useEditResume());

    expect(result.current).toMatchObject({
      content: null,
      loading: true,
      saving: false,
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

    const { result } = renderHook(() => useEditResume());

    await waitFor(() => {
      expect(result.current.content).toBe(content);
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.saving).toBe(false);
    expect(result.current.error).toBeNull();
    expect(fetch).toHaveBeenCalledWith(
      expect.stringMatching(/\/resume$/),
      expect.objectContaining({ credentials: "include" }),
    );
  });

  it("should handle failed fetch requests", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
      text: vi.fn(),
    } as unknown as Response);

    const { result } = renderHook(() => useEditResume());

    await waitFor(() => {
      expect(result.current.error).toBe("Failed to fetch resume");
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.content).toBeNull();
  });

  it("should handle empty resume content", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      text: vi.fn().mockResolvedValue("   "),
    } as unknown as Response);

    const { result } = renderHook(() => useEditResume());

    await waitFor(() => {
      expect(result.current.error).toBe("Resume content is empty");
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.content).toBeNull();
  });

  it("should handle network errors", async () => {
    vi.mocked(fetch).mockRejectedValue(new Error("Network error"));

    const { result } = renderHook(() => useEditResume());

    await waitFor(() => {
      expect(result.current.error).toBe("Network error");
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.content).toBeNull();
  });

  it("should abort the fetch request when unmounted", () => {
    const abortSpy = vi.spyOn(AbortController.prototype, "abort");
    vi.mocked(fetch).mockReturnValue(new Promise(() => {}));

    const { unmount } = renderHook(() => useEditResume());

    unmount();

    expect(abortSpy).toHaveBeenCalledOnce();
  });

  it("should update resume content", async () => {
    const content = "# Updated Resume";
    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        text: vi.fn().mockResolvedValue("# Original Resume"),
      } as unknown as Response)
      .mockResolvedValueOnce({
        ok: true,
      } as Response);

    const { result } = renderHook(() => useEditResume());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    let updateSucceeded = false;
    await act(async () => {
      updateSucceeded = await result.current.updateResume(content);
    });

    expect(updateSucceeded).toBe(true);
    expect(result.current.content).toBe(content);
    expect(result.current.saving).toBe(false);
    expect(result.current.error).toBeNull();
    expect(fetch).toHaveBeenLastCalledWith(
      expect.stringMatching(/\/resume$/),
      expect.objectContaining({
        method: "PUT",
        credentials: "include",
        headers: { "Content-Type": "text/markdown; charset=utf-8" },
        body: content,
      }),
    );
  });

  it("should handle failed update requests", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        text: vi.fn().mockResolvedValue("# Original Resume"),
      } as unknown as Response)
      .mockResolvedValueOnce({
        ok: false,
      } as Response);

    const { result } = renderHook(() => useEditResume());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    let updateSucceeded = true;
    await act(async () => {
      updateSucceeded = await result.current.updateResume("# Updated Resume");
    });

    expect(updateSucceeded).toBe(false);
    expect(result.current.content).toBe("# Original Resume");
    expect(result.current.saving).toBe(false);
    expect(result.current.error).toBe("Failed to update resume");
  });

  it("should handle non-Error update rejections", async () => {
    vi.mocked(fetch)
      .mockResolvedValueOnce({
        ok: true,
        text: vi.fn().mockResolvedValue("# Original Resume"),
      } as unknown as Response)
      .mockRejectedValueOnce("Unexpected error");

    const { result } = renderHook(() => useEditResume());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    let updateSucceeded = true;
    await act(async () => {
      updateSucceeded = await result.current.updateResume("# Updated Resume");
    });

    expect(updateSucceeded).toBe(false);
    expect(result.current.content).toBe("# Original Resume");
    expect(result.current.saving).toBe(false);
    expect(result.current.error).toBe("Failed to update resume");
  });
});
