import { useEffect, useState, useCallback } from "react";

interface EditResumeState {
  content: string | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
}

export function useEditResume() {
  const resumeUrl = import.meta.env.DEV
    ? "/api/resume"
    : `https://${import.meta.env.VITE_API_DOMAIN}/resume`;

  const [state, setState] = useState<EditResumeState>({
    content: null,
    loading: true,
    saving: false,
    error: null,
  });

  const fetchResume = useCallback(async (signal?: AbortSignal) => {
    try {
      setState((prev) => ({
        ...prev,
        loading: true,
        error: null,
      }));

      const response = await fetch(resumeUrl, {
        signal,
        credentials: "include",
      });

      if (!response.ok) {
        throw new Error("Failed to fetch resume");
      }

      const content = await response.text();

      if (!content.trim()) {
        throw new Error("Resume content is empty");
      }

      setState((prev) => ({
        ...prev,
        content,
        loading: false,
        error: null,
      }));
    } catch (error) {
      if (!signal?.aborted) {
        setState((prev) => ({
          ...prev,
          loading: false,
          error: error instanceof Error ? error.message : "Failed to fetch resume",
        }));
      }
    }
  }, []);

  const updateResume = useCallback(async (content: string): Promise<boolean> => {
    try {
      setState((prev) => ({
        ...prev,
        saving: true,
        error: null,
      }));

      const response = await fetch(resumeUrl, {
        method: "PUT",
        credentials: "include",
        headers: {
          "Content-Type": "text/markdown; charset=utf-8",
        },
        body: content,
      });

      if (!response.ok) {
        if (response.status === 502) {
          throw new Error(
            "Resume was saved, but the CDN cache could not be refreshed. Please retry the update.",
          );
        }

        throw new Error("Failed to update resume");
      }

      setState((prev) => ({
        ...prev,
        content,
        saving: false,
        error: null,
      }));

      return true;
    } catch (error) {
      setState((prev) => ({
        ...prev,
        saving: false,
        error: error instanceof Error ? error.message : "Failed to update resume",
      }));

      return false;
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    fetchResume(controller.signal);

    return () => controller.abort();
  }, [fetchResume]);

  const clearError = useCallback(() => {
    setState((prev) => ({
      ...prev,
      error: null,
    }));
  }, []);

  return {
    ...state,
    fetchResume,
    updateResume,
    clearError,
  };
}
