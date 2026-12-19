import { renderHook, waitFor } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";

import { useAuth } from "./useAuth";

describe("useAuth", () => {
  beforeEach(() => {
    vi.stubEnv("DEV", false);
    vi.stubGlobal("fetch", vi.fn());
  });

  it("should start in a loading state", () => {
    vi.mocked(fetch).mockReturnValue(new Promise(() => {}));

    const { result } = renderHook(() => useAuth());

    expect(result.current).toEqual({
      user: null,
      loading: true,
      error: null,
    });

    expect(fetch).toHaveBeenCalledOnce();
  });

  it("should fetch and return the current user", async () => {
    const user = {
      email: "test@example.com",
      name: "Test User",
      sub: "user-123",
    };

    vi.mocked(fetch).mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue(user),
    } as unknown as Response);

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });

    expect(result.current).toEqual({
      user,
      loading: false,
      error: null,
    });

    expect(fetch).toHaveBeenCalledOnce();
    expect(fetch).toHaveBeenCalledWith("/cdn-cgi/access/get-identity");
  });

  it("should handle failed identity requests", async () => {
    vi.mocked(fetch).mockResolvedValue({
      ok: false,
    } as unknown as Response);

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.error).toBe("Failed to fetch user identity");
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.user).toBeNull();
  });

  it("should handle network errors", async () => {
    vi.mocked(fetch).mockRejectedValue(new Error("Network error"));

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.error).toBe("Network error");
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.user).toBeNull();
  });

  it("should handle non-Error rejections", async () => {
    vi.mocked(fetch).mockRejectedValue("Unexpected error");

    const { result } = renderHook(() => useAuth());

    await waitFor(() => {
      expect(result.current.error).toBe("Authentication failed");
    });

    expect(result.current.loading).toBe(false);
    expect(result.current.user).toBeNull();
  });
});
